// Keep the pre-rendered link until the first frame is ready.
if (window.crossOriginIsolated && !document.querySelector('#jsoneditor')) {
    const link = document.querySelector('.trio');
    const still = link.querySelector('img');
    const canvas = document.createElement('canvas');
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    let worker, settle, pending, lastAngle;
    let busy = false;

    function stop() {
        clearTimeout(settle);
        worker?.terminate();
        worker = null;
        pending = null;
        lastAngle = null;
        busy = false;
        link.replaceChildren(still);
    }

    function fallback() {
        stop();
        document.removeEventListener('pointermove', move);
    }

    function render(frame) {
        // Keep only the latest pointer position while a frame is in flight.
        if (busy) {
            pending = frame;
            return;
        }
        busy = true;
        worker.postMessage(frame);
    }

    function move(event) {
        if (motion.matches || document.hidden) return;
        if (event.pointerType === 'touch' && !link.contains(event.target)) return;
        const bounds = event.pointerType === 'touch' ? link.getBoundingClientRect() : null;
        const x = bounds ? (event.clientX - bounds.left) / bounds.width : event.clientX / innerWidth;
        const angle = Math.round(Math.max(0, Math.min(1, x)) * 100) / 50 - 1;
        if (angle === lastAngle) return;
        lastAngle = angle;
        if (!worker) {
            worker = new Worker('/trio-render.js');
            worker.onerror = fallback;
            worker.onmessage = ({ data }) => {
                if (!data) return fallback();
                canvas.width = data.width;
                canvas.height = data.height;
                canvas.getContext('2d').putImageData(data, 0, 0);
                if (!canvas.isConnected) link.replaceChildren(canvas);
                busy = false;
                if (pending) {
                    render(pending);
                    pending = null;
                }
            };
        }
        render({ angle, fine: false });
        clearTimeout(settle);
        settle = setTimeout(() => render({ angle, fine: true }), 220);
    }

    motion.addEventListener('change', stop);
    document.addEventListener('pointermove', move);
}
