export const MAX_PHOTOS = 5;
// Characters per photo. Small enough that five still load reasonably on mobile data.
const LIMIT = 120000;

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
