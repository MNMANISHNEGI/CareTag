export const MAX_PHOTOS = 5;
// Characters per photo. Small enough that five still load reasonably on mobile data.
const LIMIT = 120000;

// Small preview of an already compressed photo, so lists load fast without every full photo.
export async function makeThumb(dataUrl) {
  const image = await new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("This photo could not be read."));
    img.src = dataUrl;
  });
  const canvas = document.createElement("canvas");
  for (const [size, quality] of [[240, 0.6], [180, 0.5], [120, 0.4]]) {
    canvas.width = canvas.height = size;
    canvas.getContext("2d").drawImage(image, 0, 0, size, size);
    const data = canvas.toDataURL("image/jpeg", quality);
    if (data.length <= 40000) return data;
  }
  return "";
}

// Crops to a square and shrinks the photo, so it loads quickly and fits in the database row.
export async function compressPhoto(file) {
  const image = await createImageBitmap(file);
  const side = Math.min(image.width, image.height);
  const canvas = document.createElement("canvas");

  for (const [size, quality] of [[640, 0.75], [560, 0.7], [440, 0.65], [320, 0.55]]) {
    canvas.width = canvas.height = size;
    canvas
      .getContext("2d")
      .drawImage(
        image,
        (image.width - side) / 2,
        (image.height - side) / 2,
        side,
        side,
        0,
        0,
        size,
        size
      );
    const data = canvas.toDataURL("image/jpeg", quality);
    if (data.length <= LIMIT) return data;
  }
  throw new Error("This photo is too large. Please choose another.");
}
