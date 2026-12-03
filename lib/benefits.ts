import raw from "@/data/benefits.json";

export const categories = ["전체", "놀이공원", "영화", "공연·전시", "외식·카페", "여행", "쇼핑·통신", "생활·교육"] as const;
export type Category = typeof categories[number];
export type OfferStatus = "active" | "ending" | "upcoming" | "expired" | "uncertain";
export interface Benefit {
 id: string;
 brand: string;
 title: string;
 category: Exclude<Category, "전체">;
 regions: string[];
 location: string;
 summary: string;
 priceLabel: string;
 price: number | null;
 originalPrice?: number | null;
 discountPercent?: number | null;
 startDate: string | null;
 endDate: string | null;
 bookingUntil?: string | null;
 travelUntil?: string | null;
 eligibility: string;
 companion: string;
 documents: string[];
 conditions: string[];
 howTo: string;
 sourceUrl: string;
 sourceName: string;
 sourceType: "official" | "news" | "reference";
 extraSources?: {label:string;url:string}[];
 verifiedAt: string;
 verification: "verified" | "needs-check";
 notes?: string;
 featured?: boolean;
 tags: string[];
}
export const dataUpdatedAt = "2026-12-03";
export const benefits = raw as Benefit[];
export const graduationDate = "2027-01-08T00:00:00+09:00";
export function todayKST(now: Date | string = new Date()): string {
 const date = typeof now === "string" ? new Date(now) : now;
 return new Date(date.getTime() + 9*60*60*1000).toISOString().slice(0,10);
}
export function daysBetween(from: string, to: string): number {
 return Math.round((Date.parse(to + "T00:00:00+09:00") - Date.parse(from + "T00:00:00+09:00")) / 86400000);
}
export function getOfferStatus(offer: Benefit, now: Date | string = new Date()): OfferStatus {
 const today = todayKST(now);
 if (offer.endDate && today > offer.endDate) return "expired";
 if (offer.verification === "needs-check" || !offer.endDate) return "uncertain";
 if (offer.startDate && today < offer.startDate) return "upcoming";
 return daysBetween(today, offer.endDate) <= 3 ? "ending" : "active";
}
export function isAvailable(offer: Benefit, now: Date | string = new Date()): boolean {
 return ["active", "ending"].includes(getOfferStatus(offer, now));
}
