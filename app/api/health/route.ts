import { benefits, dataUpdatedAt } from "@/lib/benefits";
export const dynamic = "force-dynamic";
export async function GET() {
 return Response.json({ ok: true, service: "afterbell-2027", offers: benefits.length, dataUpdatedAt, now: new Date().toISOString() }, { headers: { "Cache-Control": "no-store" } });
}
