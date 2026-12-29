/** Shrinks a chosen picture in the browser so it can be stored as a small data URL. */
export async function toSmallJpeg(file: File, maxSide = 900): Promise<string> {
  if (!/^image\/(jpeg|png|webp)$/.test(file.type)) {
    throw new Error("Choose a JPG, PNG or WebP picture.");
  }
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  for (const quality of [0.85, 0.7, 0.5]) {
    const data = canvas.toDataURL("image/jpeg", quality);
    if (data.length <= 450_000) return data;
  }
  throw new Error("That picture is too detailed. Try a smaller one.");
}
