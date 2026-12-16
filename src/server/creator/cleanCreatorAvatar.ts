import sharp from "sharp";
import { ApiError } from "../http/apiError";

/** Verifies a small JPEG, strips its metadata and returns a normalized 320-pixel profile image. */
export async function cleanCreatorAvatar(avatar: string): Promise<string> {
  if (!avatar) return "";
  try {
    const data = Buffer.from(avatar.slice("data:image/jpeg;base64,".length), "base64");
    const decoder = sharp(data, { limitInputPixels: 1_048_576, failOn: "error" });
    const meta = await decoder.metadata();
    if (meta.format !== "jpeg" || !meta.width || !meta.height || meta.width > 1024 || meta.height > 1024) throw new Error("Invalid image.");
    const image = await decoder.rotate().resize(320, 320).jpeg({ quality: 85 }).toBuffer();
    return "data:image/jpeg;base64," + image.toString("base64");
  } catch {
    throw new ApiError(422, "INVALID_AVATAR", "Choose a valid profile photo.", { avatar: "The uploaded photo could not be read." });
  }
}
