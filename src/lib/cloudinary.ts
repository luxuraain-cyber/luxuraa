import { v2 as cloudinary } from "cloudinary"

if (
  !process.env.CLOUDINARY_CLOUD_NAME ||
  !process.env.CLOUDINARY_API_KEY ||
  !process.env.CLOUDINARY_API_SECRET
) {
  // Don't throw at import time — let the upload route surface a friendly
  // error so the rest of the app keeps working if Cloudinary isn't set up.
  console.warn(
    "[cloudinary] Missing CLOUDINARY_CLOUD_NAME / API_KEY / API_SECRET — image uploads will fail."
  )
} else {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
    secure: true,
  })
}

export { cloudinary }

export const CLOUDINARY_CONFIGURED =
  !!process.env.CLOUDINARY_CLOUD_NAME &&
  !!process.env.CLOUDINARY_API_KEY &&
  !!process.env.CLOUDINARY_API_SECRET

export const CLOUDINARY_CLOUD_NAME = process.env.CLOUDINARY_CLOUD_NAME ?? ""
