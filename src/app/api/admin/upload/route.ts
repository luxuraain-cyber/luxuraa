import { NextResponse } from "next/server"
import { requireAdmin } from "@/lib/auth-guard"
import { cloudinary, CLOUDINARY_CONFIGURED } from "@/lib/cloudinary"
export const runtime = "nodejs"
const A = ["image/jpeg","image/png","image/webp","image/avif","image/gif"]
export async function POST(req: Request) {
  const g = await requireAdmin(); if (!g.ok) return g.response
  if (!CLOUDINARY_CONFIGURED) return NextResponse.json({error:"Not configured"},{status:500})
  let fd: FormData; try { fd = await req.formData() } catch { return NextResponse.json({error:"Bad request"},{status:400}) }
  const f = fd.get("file"); if (!(f instanceof File)) return NextResponse.json({error:"No file"},{status:400})
  if (!A.includes(f.type)) return NextResponse.json({error:`Bad type: ${f.type}`},{status:415})
  if (f.size > 10485760) return NextResponse.json({error:"Max 10MB"},{status:413})
  const buf = Buffer.from(await f.arrayBuffer())
  const r = await new Promise<{secure_url?:string;public_id?:string;error?:{message?:string}}>((res) => {
    const s = cloudinary.uploader.upload_stream({folder:"luxuraa/products",transformation:[{width:1400,crop:"limit"},{quality:"auto",fetch_format:"auto"}],resource_type:"image"},(e,r)=>{if(e)res({error:{message:e.message}});else res({secure_url:r?.secure_url,public_id:r?.public_id})})
    s.end(buf)
  })
  if (r.error||!r.secure_url) return NextResponse.json({error:r.error?.message??"Failed"},{status:502})
  return NextResponse.json({url:r.secure_url,publicId:r.public_id})
}
