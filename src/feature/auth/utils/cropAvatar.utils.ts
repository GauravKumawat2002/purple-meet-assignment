/** Crops an uploaded photo around its center and returns a 320-pixel JPEG data URL. */
export async function cropAvatar(source: string, zoom: number): Promise<string> {
  const photo = new Image();
  photo.src = source;
  await photo.decode();
  const size = Math.min(photo.naturalWidth, photo.naturalHeight) / zoom;
  const canvas = document.createElement("canvas");
  canvas.width = 320;
  canvas.height = 320;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Photo cropping is unavailable.");
  context.drawImage(photo, (photo.naturalWidth - size) / 2, (photo.naturalHeight - size) / 2, size, size, 0, 0, 320, 320);
  return canvas.toDataURL("image/jpeg", 0.88);
}
