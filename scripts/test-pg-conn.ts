/**
 * Tests Prisma connection to Supabase Postgres via different pooler URLs.
 * Reads credentials from .env — NO hardcoded secrets.
 * Run with: bun run scripts/test-pg-conn.ts
 */
import "dotenv/config"
import { PrismaClient } from "@prisma/client"

const baseUrl = process.env.LUXURAA_DATABASE_URL || ""
const directUrl = process.env.LUXURAA_DIRECT_URL || ""

if (!baseUrl || !directUrl) {
  console.error("Missing LUXURAA_DATABASE_URL or LUXURAA_DIRECT_URL in .env")
  process.exit(1)
}

console.log("LUXURAA_DATABASE_URL (runtime):", baseUrl.slice(0, 50) + "...")
console.log("LUXURAA_DIRECT_URL (migrations):", directUrl.slice(0, 50) + "...")

const urls = [
  { label: "transaction-pooler", url: baseUrl },
  { label: "session-pooler-direct", url: directUrl },
]

for (const { label, url } of urls) {
  console.log(`\n--- trying ${label} ---`)
  const p = new PrismaClient({ datasources: { db: { url } } })
  try {
    const r = await p.$queryRaw`SELECT 1 AS ok`
    console.log("✅ SUCCESS:", JSON.stringify(r))
    await p.$disconnect()
    break
  } catch (e: any) {
    console.log("❌ FAIL:", e.message?.slice(0, 150))
    await p.$disconnect()
  }
}
