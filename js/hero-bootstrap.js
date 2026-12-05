const host = document.getElementById('hero-3d-canvas');

function loadScene() {
    import('./hero-3d.js')
        .then(({ mountScene }) => mountScene(host))
        .catch(error => console.warn('Se mantiene la ilustración de respaldo del Hero.', error));
}

if (host && 'IntersectionObserver' in window && 'ResizeObserver' in window) {
    const observer = new IntersectionObserver(([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        const afterPaint = () => {
            if ('requestIdleCallback' in window) {
                requestIdleCallback(loadScene, { timeout: 600 });
            } else {
                setTimeout(loadScene, 0);
            }
        };

        // Dar al navegador un fotograma para mostrar el contenido y la imagen estática.
        requestAnimationFrame(() => requestAnimationFrame(afterPaint));
    });
    observer.observe(host);
}
