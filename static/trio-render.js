// The original WASM resolves ./worker.js relative to its caller. Run it
// from the site root so it also works on nested posts.
importScripts('/wasm_client.js');
const ready = wasm_bindgen('/wasm_client_bg.wasm').then(() => new wasm_bindgen.WorkerPool(1));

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
    const pool = await ready;
    const task = wasm_bindgen.RayTracerRuntime.new(scene).render(1, pool);
    try {
        return await task.promise();
    } finally {
        task.free();
    }
}

async function draw({ angle, fine }) {
    const camera = {
        width: fine ? 200 : 100,
        aspect_ratio: 1.25,
        lookfrom: { e: [2.7 * Math.sin(angle * 0.56), 2.3, 5.6 * Math.cos(angle * 0.56)] },
        lookat: { e: [0, 0.59, 0] },
        dist_to_focus: 5,
        vfov: 30,
        aperture: 0,
    };
    // At depth one, hits are black and the sky's blue channel is white.
    // Use that silhouette as alpha without changing the Rust renderer.
    const mask = await trace({ ...camera, objects: trio, max_depth: 1, samples_per_pixel: fine ? 4 : 1 });
    const image = await trace({
        ...camera,
        max_depth: 6,
        samples_per_pixel: fine ? 8 : 1,
        objects: [
            ...trio,
            sphere([0, -1000, 0], 1000, { Lambertian: { albedo: { e: [0.37, 0.49, 0.42] } } }),
            sphere([angle * 3.6, 4.5 - angle * angle * 1.6, 3.5], 1.03, { Lambertian: { albedo: { e: [20, 7, 6] } } }),
        ],
    });
    for (let i = 0; i < image.data.length; i += 4) {
        image.data[i + 3] = mask.data[i + 3] - mask.data[i + 2];
    }
    postMessage(image);
}

onmessage = ({ data }) => draw(data).catch(() => postMessage(null));
