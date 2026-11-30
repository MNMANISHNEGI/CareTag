// Crops to a square and shrinks the photo, so it loads quickly and fits in the database row.
export async function compressPhoto(file) {
  const image = await createImageBitmap(file);
  const side = Math.min(image.width, image.height);
  const canvas = document.createElement("canvas");

  for (const [size, quality] of [[640, 0.8], [520, 0.7], [400, 0.6]]) {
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
    if (data.length <= 200000) return data;
  }
  throw new Error("This photo is too large. Please choose another.");
}
