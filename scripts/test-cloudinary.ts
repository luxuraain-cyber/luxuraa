/**
 * Upload test: creates a tiny PNG and uploads it to Cloudinary using the
 * same upload_stream pattern the actual API route uses.
 *
 * Run with: bun run scripts/test-cloudinary.ts
 */
import "dotenv/config"
import { v2 as cloudinary } from "cloudinary"
import { readFileSync, writeFileSync, unlinkSync } from "fs"

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
  secure: true,
})

// A 4x4 red PNG (base64-encoded)
const TINY_PNG_B64 =
  "iVBORw0KGgoAAAANSUhEUgAAAAQAAAAECAYAAACp8Z5+AAAAFklEQVQIW2P8z8DwnwEHYBxVSF9wAHmaAwBu7x2/AAAAAElFTkSuQmCC"

async function main() {
  console.log("\n=== Cloudinary upload test ===")
  console.log("Cloud name:", process.env.CLOUDINARY_CLOUD_NAME)

  const buffer = Buffer.from(TINY_PNG_B64, "base64")
  console.log("Test image size:", buffer.length, "bytes")

  try {
    const result = await new Promise<any>((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        {
          folder: "luxuraa/test",
          transformation: [
            { width: 1400, crop: "limit" },
            { quality: "auto", fetch_format: "auto" },
          ],
          resource_type: "image",
        },
        (error, result) => {
          if (error) reject(error)
          else resolve(result)
        }
      )
      stream.end(buffer)
    })

    console.log("\n✅ Upload succeeded!")
    console.log("  URL:      ", result.secure_url)
    console.log("  Public ID:", result.public_id)
    console.log("  Size:     ", result.bytes, "bytes")
    console.log("  Format:   ", result.format)
    console.log("  Width x H:", result.width, "x", result.height)

    // Clean up the test asset
    try {
      const destroyed = await cloudinary.uploader.destroy(result.public_id, {
        resource_type: "image",
      })
      console.log("\n  Cleanup:  deleted test asset:", destroyed.result)
    } catch (e) {
      console.log("\n  Cleanup:  could not auto-delete test asset (manual cleanup needed)")
    }
  } catch (e: any) {
    console.error("\n❌ Upload failed.")
    console.error("Error:", JSON.stringify(e, Object.getOwnPropertyNames(e), 2).slice(0, 1500))
    process.exit(1)
  }
}

main()
