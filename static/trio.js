// tools/render-trio.js traces this 9×9 sheet once, rather than on every visit.
const link = document.querySelector('.trio');
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const still = link.querySelector('img');
const views = new Image();
const canvas = document.createElement('canvas');
const columns = 9;
const last = columns ** 2 - 1;
let current = last / 2;
let target = current;
let pending;

function draw() {
    pending = null;
    if (current === target || document.hidden || motion.matches) return;
    const delta = target - current;
    current += Math.sign(delta) * Math.ceil(Math.abs(delta) / 2);
    const { width, height } = canvas;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, width, height);
    ctx.drawImage(views, current % columns * width, Math.floor(current / columns) * height,
        width, height, 0, 0, width, height);
    if (!canvas.isConnected) link.replaceChildren(canvas);
    if (current !== target) pending = requestAnimationFrame(draw);
}

views.onload = () => {
    canvas.width = views.naturalWidth / columns;
    canvas.height = views.naturalHeight / columns;
    pending = requestAnimationFrame(draw);
};

function move(event) {
    const touch = event.pointerType === 'touch';
    if (touch && !link.contains(event.target)) return;
    const bounds = touch ? link.getBoundingClientRect() : null;
    const x = touch ? (event.clientX - bounds.left) / bounds.width : event.clientX / innerWidth;
    target = Math.round(Math.max(0, Math.min(1, x)) * last);
    if (target === current || pending) return;
    if (!views.src) views.src = '/trio-views.webp';
    else if (views.naturalWidth) pending = requestAnimationFrame(draw);
}

const observer = new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting && !motion.matches) document.addEventListener('pointermove', move);
    else document.removeEventListener('pointermove', move);
});

function reset() {
    observer.disconnect();
    document.removeEventListener('pointermove', move);
    current = target = last / 2;
    link.replaceChildren(still);
    if (!motion.matches) observer.observe(link);
}

motion.addEventListener('change', reset);
reset();
