import { benefits, categories, dataUpdatedAt, getOfferStatus, graduationDate, todayKST } from "@/lib/benefits";
export const dynamic = "force-dynamic";
export async function GET(request: Request) {
  const { searchParams: query } = new URL(request.url);
  const now = new Date();
  const q = (query.get("q") || "").trim().toLocaleLowerCase("ko-KR").slice(0, 200);
  const category = query.get("category");
  const region = query.get("region");
  const status = query.get("status");
  const requestedIds = query.get("ids")?.split(",").slice(0, 100);
  const items = benefits.filter(item => {
    if (q && ![item.brand, item.title, item.summary, item.location, ...item.tags].join(" ").toLocaleLowerCase("ko-KR").includes(q)) return false;
    if (category && category !== "전체" && item.category !== category) return false;
    if (region && region !== "전체" && !item.regions.includes(region) && !item.regions.includes("전국")) return false;
    if (requestedIds && !requestedIds.includes(item.id)) return false;
    const actual = getOfferStatus(item, now);
    if (status === "available" && !["active", "ending"].includes(actual)) return false;
    if (status && status !== "all" && status !== "available" && status !== actual) return false;
    return true;
  }).map(item => ({ ...item, status: getOfferStatus(item, now) }));
  return Response.json({ items, total: items.length, dataUpdatedAt, asOf: now.toISOString(), today: todayKST(now), timeZone: "Asia/Seoul", graduationDate, categories }, { headers: { "Cache-Control": "public, max-age=30, s-maxage=60", "X-Content-Type-Options": "nosniff" } });
}
