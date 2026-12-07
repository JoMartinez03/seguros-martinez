import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { SVGLoader } from 'three/addons/loaders/SVGLoader.js';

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

export async function mountScene(host) {
    const canvas = document.createElement('canvas');
    const attributes = { alpha: true, antialias: true };
    const context = canvas.getContext('webgl2', attributes);
    if (!context) return;

    const scene = new THREE.Scene();
    const listeners = new AbortController();
    const { signal } = listeners;
    let renderer;
    let environment;
    let logoGeometry;
    let resizeObserver;
    let visibilityObserver;
    let lossTimeout;
    let frame = 0;
    let contextLost = false;
    let disposed = false;

    function stop() {
        cancelAnimationFrame(frame);
        frame = 0;
    }

    function dispose() {
        if (disposed) return;
        disposed = true;
        stop();
        clearTimeout(lossTimeout);
        listeners.abort();
        resizeObserver?.disconnect();
        visibilityObserver?.disconnect();

        const resources = new Set();
        if (logoGeometry) resources.add(logoGeometry);
        scene.traverse(object => {
            if (!object.isMesh) return;
            resources.add(object.geometry);
            resources.add(object.material);
            if (object.material.map) resources.add(object.material.map);
        });
        resources.forEach(resource => resource.dispose());
        scene.environment = null;
        environment?.dispose();
        renderer?.dispose();
        context.getExtension('WEBGL_lose_context')?.loseContext();
        canvas.remove();
        host.classList.remove('is-rendered');
    }

    function lightEnvironment() {
        environment?.dispose();
        const room = new RoomEnvironment();
        const pmrem = new THREE.PMREMGenerator(renderer);
        try {
            environment = pmrem.fromScene(room, 0.04);
            scene.environment = environment.texture;
        } finally {
            pmrem.dispose();
            room.dispose();
        }
    }

    window.addEventListener('pagehide', event => {
        if (event.persisted) stop();
        else dispose();
    }, { signal });

    try {
        const geometry = await loadMonogram();
        if (disposed) {
            geometry.dispose();
            return;
        }
        logoGeometry = geometry;
        renderer = new THREE.WebGLRenderer({ canvas, context, ...attributes });
        const camera = new THREE.PerspectiveCamera(33, 1, 0.1, 30);
        lightEnvironment();
        renderer.setClearColor(0xF8F7F3, 0);
        renderer.toneMapping = THREE.ACESFilmicToneMapping;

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
        const logo = new THREE.Mesh(logoGeometry, gold);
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
        let nextRender;
        let renderInterval = 1000 / 60;
        let constrained = false;
        let slowFrames = 0;
        let floatHeight = 0;
        let viewportWidth = 0;
        let viewportHeight = 0;
        let pixelRatio = 0;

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
            if (nextRender === undefined || now + 0.5 >= nextRender) {
                const elapsed = previousTime === undefined ? 0 : (now - previousTime) / 1000;
                time += elapsed;
                previousTime = now;
                const smoothing = 1 - Math.pow(0.95, elapsed * 60);
                piece.rotation.x = THREE.MathUtils.lerp(piece.rotation.x, -pointer.y * pointerLimit, smoothing);
                piece.rotation.y = THREE.MathUtils.lerp(piece.rotation.y, pointer.x * pointerLimit, smoothing);

                const started = performance.now();
                renderPose(time);
                slowFrames = performance.now() - started > 20 ? slowFrames + 1 : 0;
                if (slowFrames >= 6) renderInterval = 1000 / 30;

                // Conservar el tiempo del movimiento y evitar compensar cuadros perdidos en ráfaga.
                nextRender = Math.max(now, (nextRender ?? now) + renderInterval);
            }
            frame = requestAnimationFrame(animate);
        }

        function syncPlayback() {
            stop();
            previousTime = undefined;
            nextRender = undefined;
            if (disposed || contextLost || document.hidden) return;
            if (reducedMotion.matches) {
                const needsReset = time !== 0 || piece.rotation.x !== 0 || piece.rotation.y !== 0;
                piece.rotation.set(0, 0, 0);
                pointer.set(0, 0);
                time = 0;
                if (needsReset) renderPose(0);
            } else if (visible) {
                frame = requestAnimationFrame(animate);
            }
        }

        function resize(force = false) {
            const { width, height } = host.getBoundingClientRect();
            if (!width || !height || contextLost) return;
            const limited = width <= 360 || navigator.deviceMemory <= 4 || navigator.hardwareConcurrency <= 4;
            const ratio = Math.min(window.devicePixelRatio || 1, limited ? 1.25 : 2);
            if (!force && width === viewportWidth && height === viewportHeight && ratio === pixelRatio) return;
            viewportWidth = width;
            viewportHeight = height;
            pixelRatio = ratio;
            if (force || limited !== constrained) {
                constrained = limited;
                renderInterval = 1000 / (constrained ? 30 : 60);
                slowFrames = 0;
            }
            camera.aspect = width / height;
            const diameter = Math.min(width * 0.92, height * 0.85, 480);
            const focalLength = height / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)));
            const distance = sphereRadius * Math.hypot(1, 2 * focalLength / diameter);
            floatHeight = floatPixels * distance / focalLength;
            camera.position.set(0, 0.15 + distance * Math.sin(0.12), distance * Math.cos(0.12));
            camera.lookAt(0, -0.15, 0);
            camera.updateProjectionMatrix();
            renderer.transmissionResolutionScale = constrained ? 0.5 : 0.85;
            renderer.setDrawingBufferSize(width, height, pixelRatio);
            renderPose(reducedMotion.matches ? 0 : time);
        }

        host.addEventListener('pointermove', event => {
            if (event.pointerType === 'touch' || reducedMotion.matches) return;
            const bounds = host.getBoundingClientRect();
            pointer.set(2 * (event.clientX - bounds.left) / bounds.width - 1,
                1 - 2 * (event.clientY - bounds.top) / bounds.height).clampLength(0, 1);
        }, { signal });
        host.addEventListener('pointerleave', () => pointer.set(0, 0), { signal });
        canvas.addEventListener('webglcontextlost', event => {
            event.preventDefault();
            contextLost = true;
            host.classList.remove('is-rendered');
            syncPlayback();
            lossTimeout = setTimeout(dispose, 8000);
        }, { signal });
        canvas.addEventListener('webglcontextrestored', () => {
            clearTimeout(lossTimeout);
            contextLost = false;
            try {
                lightEnvironment();
                resize(true);
                host.classList.add('is-rendered');
                syncPlayback();
            } catch (error) {
                dispose();
                console.warn('No se pudo restaurar la escena 3D.', error);
            }
        }, { signal });

        resize();
        if (context.isContextLost()) {
            dispose();
            return;
        }
        host.append(canvas);
        host.classList.add('is-rendered');

        resizeObserver = new ResizeObserver(() => resize());
        resizeObserver.observe(host);
        visibilityObserver = new IntersectionObserver(([entry]) => {
            visible = entry.isIntersecting;
            syncPlayback();
        });
        visibilityObserver.observe(host);
        reducedMotion.addEventListener('change', syncPlayback, { signal });
        document.addEventListener('visibilitychange', syncPlayback, { signal });
        window.addEventListener('pageshow', event => {
            if (event.persisted) syncPlayback();
        }, { signal });
    } catch (error) {
        dispose();
        throw error;
    }
}
