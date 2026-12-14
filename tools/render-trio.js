// Run this script in the console at /ray-tracer/ once Render is enabled.
// Save the downloaded sprite sheet and center frame in static/.

function sphere(center, radius, material) {
    return { Sphere: { center: { e: center }, radius, material } };
}

function metal(e) {
    return { Metallic: { albedo: { e }, fuzziness: 0 } };
}

const trio = [
    sphere([-0.49, 0.86, 0], 0.86, metal([0.075, 0.42, 0.25])),
    sphere([0.67, 0.53, 0.55], 0.53, metal([0.98, 0.36, 0.11])),
    sphere([0.17, 0.31, 1.32], 0.31, metal([0.75, 0.87, 0.85])),
];

async function trace(scene) {
    const task = wasm_bindgen.RayTracerRuntime.new(scene).render(4, pool);
    try {
        return await task.promise();
    } finally {
        task.free();
    }
}

async function draw(angle, width) {
    const camera = {
        width,
        aspect_ratio: 1.25,
        lookfrom: { e: [2.7 * Math.sin(angle * 0.56), 2.3, 5.6 * Math.cos(angle * 0.56)] },
        lookat: { e: [0, 0.59, 0] },
        dist_to_focus: 5,
        vfov: 30,
        aperture: 0,
    };
    // At depth one, hits are black and the sky's blue channel is white.
    // Use that silhouette as alpha without changing the Rust renderer.
    const mask = await trace({ ...camera, objects: trio, max_depth: 1, samples_per_pixel: 16 });
    const image = await trace({
        ...camera,
        max_depth: 6,
        samples_per_pixel: 48,
        objects: [
            ...trio,
            sphere([0, -1000, 0], 1000, { Lambertian: { albedo: { e: [0.37, 0.49, 0.42] } } }),
            sphere([angle * 3.6, 4.5 - angle * angle * 1.6, 3.5], 1.03, { Lambertian: { albedo: { e: [20, 7, 6] } } }),
        ],
    });
    for (let i = 0; i < image.data.length; i += 4) {
        image.data[i + 3] = mask.data[i + 3] - mask.data[i + 2];
    }
    return image;
}

function save(canvas, name) {
    const link = document.createElement('a');
    link.download = name;
    link.href = canvas.toDataURL('image/webp', 0.85);
    link.click();
}

async function renderTrio() {
    const sheet = document.createElement('canvas');
    const width = 160, height = 128, columns = 9;
    sheet.width = width * columns;
    sheet.height = height * columns;
    for (let i = 0; i < columns ** 2; i++) {
        const frame = await draw(i / 40 - 1, width);
        sheet.getContext('2d').putImageData(frame, i % columns * width, Math.floor(i / columns) * height);
        if (i === 40) {
            const still = document.createElement('canvas');
            still.width = width;
            still.height = height;
            still.getContext('2d').putImageData(frame, 0, 0);
            save(still, 'trio.webp');
        }
    }
    save(sheet, 'trio-views.webp');
}

renderTrio();
