import { v2 as cloudinary } from "cloudinary";

const configured = Boolean(
  process.env.CLOUDINARY_CLOUD_NAME &&
    process.env.CLOUDINARY_API_KEY &&
    process.env.CLOUDINARY_API_SECRET,
);

if (configured) {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
  });
}

export function isUploadConfigured() {
  return configured;
}

export async function uploadImage(file: File, folder = "mypaisa") {
  if (!configured) {
    return {
      url: undefined as string | undefined,
      simulated: true,
      message:
        "Cloudinary is not configured. Profile photos will be skipped until CLOUDINARY_* keys are added.",
    };
  }

  const bytes = Buffer.from(await file.arrayBuffer());
  const dataUri = `data:${file.type};base64,${bytes.toString("base64")}`;
  const result = await cloudinary.uploader.upload(dataUri, {
    folder,
    resource_type: "image",
    transformation: [{ width: 800, height: 800, crop: "limit" }],
  });

  return { url: result.secure_url, simulated: false, message: "Uploaded" };
}
