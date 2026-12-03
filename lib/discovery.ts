import { categories, getOfferStatus, type Benefit, type Category, type OfferStatus } from "./benefits";

export type QuickFilter = "all" | "ending" | "friends" | "saved";
export type SortOrder = "recommended" | "deadline" | "price" | "name";
export type StatusFilter = "available" | "all" | "uncertain" | "expired";

export interface DiscoveryFilters {
  query: string;
  category: Category;
  region: string;
  quick: QuickFilter;
  sort: SortOrder;
  status: StatusFilter;
}

export const defaultFilters: DiscoveryFilters = {
  query: "",
  category: "전체",
  region: "전체 지역",
  quick: "all",
  sort: "recommended",
  status: "available",
};

const quickFilters: readonly string[] = ["all", "ending", "friends", "saved"];
const sortOrders: readonly string[] = ["recommended", "deadline", "price", "name"];
const statusFilters: readonly string[] = ["available", "all", "uncertain", "expired"];
const appParameters = ["q", "category", "region", "view", "sort", "status", "expired", "list", "offer"];
const statusRank: Record<OfferStatus, number> = { ending: 0, active: 1, upcoming: 2, uncertain: 3, expired: 4 };

function validIds(ids: readonly string[], offers: readonly Benefit[]): string[] {
  const allowed = new Set(offers.map(offer => offer.id));
  const result = new Set<string>();
  for (const value of ids) {
    const id = value.trim();
    if (allowed.has(id)) result.add(id);
    if (result.size === 100) break;
  }
  return [...result];
}

export function parseDiscoveryUrl(params: URLSearchParams, offers: readonly Benefit[]): {
  filters: DiscoveryFilters;
  sharedIds: string[] | null;
  selectedId: string | null;
} {
  const category = params.get("category") || "";
  const region = params.get("region") || "";
  const quick = params.get("view") || "";
  const sort = params.get("sort") || "";
  const status = params.get("status") || "";
  const sharedIds = params.has("list") ? validIds((params.get("list") || "").split(","), offers) : null;
  const selectedId = params.get("offer");
  const regionOptions = new Set([defaultFilters.region, ...offers.flatMap(offer => offer.regions)]);
  const resolvedQuick = quickFilters.includes(quick) && !(sharedIds !== null && quick === "saved")
    ? quick as QuickFilter : defaultFilters.quick;

  return {
    filters: {
      query: (params.get("q") || "").slice(0, 200),
      category: categories.includes(category as Category) ? category as Category : defaultFilters.category,
      region: regionOptions.has(region) ? region : defaultFilters.region,
      quick: resolvedQuick,
      sort: sortOrders.includes(sort) ? sort as SortOrder : defaultFilters.sort,
      status: statusFilters.includes(status) ? status as StatusFilter
        : params.get("expired") === "1" || sharedIds !== null || resolvedQuick === "saved" ? "all" : defaultFilters.status,
    },
    sharedIds,
    selectedId: selectedId && offers.some(offer => offer.id === selectedId) ? selectedId : null,
  };
}

export function writeDiscoveryUrl(
  base: string | URL,
  filters: DiscoveryFilters,
  sharedIds: readonly string[] | null,
  selectedId: string | null,
): URL {
  const url = new URL(base.toString());
  for (const key of appParameters) url.searchParams.delete(key);
  const quick = sharedIds !== null && filters.quick === "saved" ? "all" : filters.quick;
  const values = {
    q: filters.query.slice(0, 200),
    category: filters.category === defaultFilters.category ? "" : filters.category,
    region: filters.region === defaultFilters.region ? "" : filters.region,
    view: quick === defaultFilters.quick ? "" : quick,
    sort: filters.sort === defaultFilters.sort ? "" : filters.sort,
    status: filters.status !== defaultFilters.status || sharedIds !== null || quick === "saved" ? filters.status : "",
    offer: selectedId || "",
  };
  for (const [key, value] of Object.entries(values)) {
    if (value) url.searchParams.set(key, value);
  }
  if (sharedIds !== null) url.searchParams.set("list", [...new Set(sharedIds)].slice(0, 100).join(","));
  return url;
}

export function createCollectionUrl(base: string | URL, ids: readonly string[], offers: readonly Benefit[]): URL {
  const url = new URL(base.toString());
  url.search = "";
  url.hash = "";
  url.searchParams.set("list", validIds(ids, offers).join(","));
  return url;
}

export function hasCompanion(offer: Benefit): boolean {
  return !/없음|불가|확인|본인 대상|본인만|본인 한정|당첨자.*1매/.test(offer.companion)
    && /동반|친구|[1-9]명|[1-9]인|부모님|테이블|인원 제한 없이|포함 [2-9]매/.test(offer.companion);
}

export function filterBenefits(
  offers: readonly Benefit[],
  filters: DiscoveryFilters,
  now: Date | string,
  savedIds: readonly string[] = [],
  sharedIds: readonly string[] | null = null,
): Benefit[] {
  const term = filters.query.trim().toLocaleLowerCase("ko-KR");
  const saved = new Set(savedIds);
  const shared = sharedIds === null ? null : new Set(sharedIds);
  const statuses = new Map<string, OfferStatus>();
  const result = offers.filter(offer => {
    const status = getOfferStatus(offer, now);
    statuses.set(offer.id, status);
    if (shared && !shared.has(offer.id)) return false;
    if (filters.status === "available" && status !== "active" && status !== "ending") return false;
    if (filters.status === "uncertain" && status !== "uncertain") return false;
    if (filters.status === "expired" && status !== "expired") return false;
    if (filters.category !== "전체" && offer.category !== filters.category) return false;
    if (filters.region !== "전체 지역" && !offer.regions.includes("전국")
      && !offer.regions.some(region => region.includes(filters.region)) && !offer.location.includes(filters.region)) return false;
    if (filters.quick === "ending" && status !== "ending") return false;
    if (filters.quick === "friends" && !hasCompanion(offer)) return false;
    if (filters.quick === "saved" && !saved.has(offer.id)) return false;
    return !term || [offer.brand, offer.title, offer.summary, offer.category, offer.location,
      offer.companion, ...offer.tags, ...offer.regions].some(value => value.toLocaleLowerCase("ko-KR").includes(term));
  });

  return result.sort((a, b) => {
    if (filters.sort === "name") return a.brand.localeCompare(b.brand, "ko");
    if (filters.sort === "price") return (a.price ?? Infinity) - (b.price ?? Infinity) || a.brand.localeCompare(b.brand, "ko");
    if (filters.sort === "deadline") return (a.endDate || "9999").localeCompare(b.endDate || "9999");
    return statusRank[statuses.get(a.id)!] - statusRank[statuses.get(b.id)!]
      || Number(Boolean(b.featured)) - Number(Boolean(a.featured))
      || (a.endDate || "9999").localeCompare(b.endDate || "9999");
  });
}
