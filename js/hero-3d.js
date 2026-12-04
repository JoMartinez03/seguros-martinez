import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { SVGLoader } from 'three/addons/loaders/SVGLoader.js';

const host = document.getElementById('hero-3d-canvas');
const hero = document.getElementById('inicio');
const sphereRadius = 1.2;
const floatSeconds = 4;
const floatPixels = 11;
const pointerLimit = THREE.MathUtils.degToRad(6);
const fullTurn = 2 * Math.PI;

function strokeShape(points, halfWidth) {
    // Los trazos del SVG oficial son polilíneas abiertas, con uniones en inglete.
    const normals = points.slice(1).map((point, index) => {
        const direction = point.clone().sub(points[index]).normalize();
        return new THREE.Vector2(-direction.y, direction.x);
    });
    const offsets = points.map((_, index) => {
        const incoming = normals[index - 1];
        const outgoing = normals[index];
        if (!incoming || !outgoing) return (incoming ?? outgoing).clone().multiplyScalar(halfWidth);

        const bisector = incoming.clone().add(outgoing).normalize();
        return bisector.multiplyScalar(halfWidth / bisector.dot(incoming));
    });
    const left = points.map((point, index) => point.clone().add(offsets[index]));
    const right = points.map((point, index) => point.clone().sub(offsets[index])).reverse();
    return new THREE.Shape([...left, ...right]);
}

async function loadMonogram() {
    const svg = await new SVGLoader().loadAsync(new URL('../assets/branding/monograma-am.svg', import.meta.url).href);
    const units = 0.0079;
    const outlines = svg.paths.flatMap(path => {
        const halfWidth = Number(path.userData.style.strokeWidth) * units / 2;
        return path.subPaths.map(subpath => {
            const points = subpath.getPoints().map(point => new THREE.Vector2(point.x * units, -point.y * units));
            return strokeShape(points, halfWidth);
        });
    });
    const geometry = new THREE.ExtrudeGeometry(outlines, {
        depth: 0.075,
        bevelEnabled: true,
        bevelThickness: 0.01,
        bevelSize: 0.009,
        bevelSegments: 3
    });
    geometry.center();
    return geometry;
}

function makeShadow() {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 128;
    const context = canvas.getContext('2d');
    const gradient = context.createRadialGradient(64, 64, 0, 64, 64, 64);
    gradient.addColorStop(0, 'rgba(10, 34, 57, 0.18)');
    gradient.addColorStop(1, 'rgba(10, 34, 57, 0)');
    context.fillStyle = gradient;
    context.fillRect(0, 0, 128, 128);

    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    const shadow = new THREE.Mesh(
        new THREE.PlaneGeometry(3.35, 2.2),
        new THREE.MeshBasicMaterial({ map: texture, transparent: true, depthWrite: false, toneMapped: false })
    );
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.y = -1.48;
    return shadow;
}

async function mountScene() {
    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    let frame = 0;
    let contextLost = false;

    try {
        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(33, 1, 0.1, 30);
        let environment;
        function lightEnvironment() {
            environment?.dispose();
            const room = new RoomEnvironment();
            const pmrem = new THREE.PMREMGenerator(renderer);
            environment = pmrem.fromScene(room, 0.04);
            scene.environment = environment.texture;
            pmrem.dispose();
            room.dispose();
        }
        lightEnvironment();
        renderer.setClearColor(0xF8F7F3, 0);
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.transmissionResolutionScale = 0.85;

        const gold = new THREE.MeshStandardMaterial({
            color: 0xC5A059, metalness: 0.78, roughness: 0.24,
            envMapIntensity: 1.25, emissive: 0xB99A57, emissiveIntensity: 0.2
        });
        const core = new THREE.Mesh(
            new THREE.SphereGeometry(1.08, 48, 32),
            new THREE.MeshPhysicalMaterial({
                color: 0x0A2239, roughness: 0.25, metalness: 0.15, clearcoat: 0.8,
                clearcoatRoughness: 0.22, envMapIntensity: 0.55
            })
        );
        // El núcleo es menos profundo para dejar el monograma dentro del cristal.
        core.scale.z = 0.54;
        const logo = new THREE.Mesh(await loadMonogram(), gold);
        logo.position.z = 0.62;
        const inner = new THREE.Group();
        inner.add(core, logo);

        const glass = new THREE.MeshPhysicalMaterial({
            color: 0xFFFFFF, transmission: 0.65, ior: 1.45,
            thickness: 0.8, roughness: 0.06, clearcoat: 1,
            envMapIntensity: 0.58, transparent: true, depthWrite: false
        });
        // Dejar que el reflejo gane intensidad en el borde y mantener limpio el centro.
        glass.onBeforeCompile = shader => {
            shader.fragmentShader = shader.fragmentShader.replace('#include <opaque_fragment>', [
                '#include <opaque_fragment>',
                'float edge = 1.0 - clamp(dot(normal, normalize(vViewPosition)), 0.0, 1.0);',
                'gl_FragColor.a = mix(0.09, 0.85, pow(edge, 2.35));'
            ].join('\n'));
        };
        const sphere = new THREE.Mesh(new THREE.SphereGeometry(sphereRadius, 64, 40), glass);
        const ringGeometry = new THREE.TorusGeometry(1.245, 0.009, 8, 128);
        const ringMaterial = new THREE.MeshStandardMaterial({
            color: 0xC5A059, metalness: 0.9, roughness: 0.22
        });
        const firstRing = new THREE.Mesh(ringGeometry, ringMaterial);
        const secondRing = new THREE.Mesh(ringGeometry, ringMaterial);
        firstRing.position.y = secondRing.position.y = -0.025;
        const piece = new THREE.Group();
        piece.add(inner, sphere, firstRing, secondRing);
        const shadow = makeShadow();
        scene.add(piece, shadow);

        const key = new THREE.DirectionalLight(0xFFF8E7, 2.5);
        key.position.set(3, 5, 4);
        const rim = new THREE.PointLight(0x1B4965, 1.5);
        rim.position.set(-2, 1.8, -2.5);
        const fill = new THREE.DirectionalLight(0xFFF3D8, 1.15);
        fill.position.set(-3, 1, 5);
        scene.add(key, rim, fill);

        const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
        const pointer = new THREE.Vector2();
        let visible = false;
        let time = 0;
        let previousTime;
        let floatHeight = 0;

        function renderPose(t) {
            const bob = Math.sin(t * fullTurn / floatSeconds);
            piece.position.y = bob * floatHeight;
            inner.rotation.y = Math.sin(t * 0.85) * 0.55;
            firstRing.rotation.set(0.5, t * 0.21, 0.12);
            secondRing.rotation.set(-0.58, -t * 0.18, -0.35);
            shadow.scale.setScalar(1 + bob * 0.08);
            shadow.material.opacity = 0.82 - bob * 0.12;
            renderer.render(scene, camera);
        }

        function animate(now) {
            frame = 0;
            if (previousTime !== undefined) time += (now - previousTime) / 1000;
            previousTime = now;
            piece.rotation.x = THREE.MathUtils.lerp(piece.rotation.x, -pointer.y * pointerLimit, 0.05);
            piece.rotation.y = THREE.MathUtils.lerp(piece.rotation.y, pointer.x * pointerLimit, 0.05);
            renderPose(time);
            frame = requestAnimationFrame(animate);
        }

        function syncPlayback() {
            if (frame) cancelAnimationFrame(frame);
            frame = 0;
            previousTime = undefined;
            if (contextLost) return;
            if (reducedMotion.matches) {
                piece.rotation.set(0, 0, 0);
                pointer.set(0, 0);
                time = 0;
                renderPose(0);
            } else if (visible && !document.hidden) {
                frame = requestAnimationFrame(animate);
            }
        }

        function resize() {
            const { width, height } = host.getBoundingClientRect();
            if (!width || !height || contextLost) return;
            camera.aspect = width / height;
            const diameter = Math.min(width * 0.92, height * 0.85, 480);
            const focalLength = height / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)));
            const distance = sphereRadius * Math.hypot(1, 2 * focalLength / diameter);
            floatHeight = floatPixels * distance / focalLength;
            camera.position.set(0, 0.15 + distance * Math.sin(0.12), distance * Math.cos(0.12));
            camera.lookAt(0, -0.15, 0);
            camera.updateProjectionMatrix();
            renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
            renderer.setSize(width, height, false);
            renderPose(reducedMotion.matches ? 0 : time);
        }

        host.addEventListener('pointermove', event => {
            if (event.pointerType === 'touch' || reducedMotion.matches) return;
            const bounds = host.getBoundingClientRect();
            pointer.set(2 * (event.clientX - bounds.left) / bounds.width - 1,
                1 - 2 * (event.clientY - bounds.top) / bounds.height).clampLength(0, 1);
        });
        host.addEventListener('pointerleave', () => pointer.set(0, 0));
        const canvas = renderer.domElement;
        canvas.addEventListener('webglcontextlost', event => {
            event.preventDefault();
            contextLost = true;
            host.classList.remove('is-rendered');
            syncPlayback();
        });
        canvas.addEventListener('webglcontextrestored', () => {
            lightEnvironment();
            contextLost = false;
            resize();
            host.classList.add('is-rendered');
            syncPlayback();
        });

        resize();
        host.append(canvas);
        host.classList.add('is-rendered');
        new ResizeObserver(resize).observe(host);
        new IntersectionObserver(([entry]) => {
            visible = entry.isIntersecting;
            syncPlayback();
        }).observe(hero);
        reducedMotion.addEventListener('change', syncPlayback);
        document.addEventListener('visibilitychange', syncPlayback);
    } catch (error) {
        renderer.dispose();
        throw error;
    }
}

if (host && hero) {
    mountScene().catch(error => console.warn('Escena 3D no disponible. Se muestra la ilustración del inicio.', error));
}
