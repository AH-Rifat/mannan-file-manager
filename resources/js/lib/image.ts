const TARGET_BYTES = 1024 * 1024;
const MAX_DIMENSION = 1920;
const MIN_DIMENSION = 640;
const QUALITY_STEPS = [0.85, 0.75, 0.65, 0.55];

function canvasToBlob(
    canvas: HTMLCanvasElement,
    type: string,
    quality: number,
): Promise<Blob | null> {
    return new Promise((resolve) => canvas.toBlob(resolve, type, quality));
}

async function supportsWebp(): Promise<boolean> {
    const canvas = document.createElement("canvas");
    canvas.width = 1;
    canvas.height = 1;

    return (await canvasToBlob(canvas, "image/webp", 0.8))?.type === "image/webp";
}

function withExtension(name: string, mimeType: string): string {
    const base = name.replace(/\.[^.]+$/, "") || "image";

    return `${base}.${mimeType === "image/webp" ? "webp" : "jpg"}`;
}

/**
 * Shrinks any image to roughly 1 MB or less (usually a few hundred KB) by
 * resizing and re-encoding it in the browser, so the upload stays small
 * whatever the original size was.
 */
export async function compressImage(file: File): Promise<File> {
    let bitmap: ImageBitmap;

    try {
        bitmap = await createImageBitmap(file, {
            imageOrientation: "from-image",
        });
    } catch {
        throw new Error("This image could not be read.");
    }

    const longestSide = Math.max(bitmap.width, bitmap.height);
    let scale = Math.min(1, MAX_DIMENSION / longestSide);
    const outputType = (await supportsWebp()) ? "image/webp" : "image/jpeg";
    let best: Blob | null = null;

    try {
        while (true) {
            const canvas = document.createElement("canvas");
            canvas.width = Math.max(1, Math.round(bitmap.width * scale));
            canvas.height = Math.max(1, Math.round(bitmap.height * scale));

            const context = canvas.getContext("2d");

            if (!context) {
                throw new Error("This image could not be processed.");
            }

            if (outputType === "image/jpeg") {
                context.fillStyle = "#ffffff";
                context.fillRect(0, 0, canvas.width, canvas.height);
            }

            context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);

            for (const quality of QUALITY_STEPS) {
                const blob = await canvasToBlob(canvas, outputType, quality);

                if (!blob) {
                    throw new Error("This image could not be processed.");
                }

                best = blob;

                if (blob.size <= TARGET_BYTES) {
                    break;
                }
            }

            const reachedFloor =
                Math.max(canvas.width, canvas.height) <= MIN_DIMENSION;

            if (best && (best.size <= TARGET_BYTES || reachedFloor)) {
                break;
            }

            scale *= 0.8;
        }
    } finally {
        bitmap.close();
    }

    if (!best) {
        throw new Error("This image could not be processed.");
    }

    if (
        file.size <= best.size &&
        ["image/jpeg", "image/png", "image/webp"].includes(file.type)
    ) {
        return file;
    }

    return new File([best], withExtension(file.name, best.type), {
        type: best.type,
        lastModified: Date.now(),
    });
}
