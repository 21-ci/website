import raw from "./pricing.json";

/**
 * Location-aware pricing. All figures are stored in USD in `pricing.json` and
 * converted to the visitor's currency at render time. Editing the JSON is the
 * only thing needed to change prices, regions, or add a resource line.
 */

export type RegionId = "tashkent" | "almaty" | "dubai" | "frankfurt";

export interface PricingResource {
  id: string;
  tier?: "low-load" | "high-load";
  label?: string;
  unit: string;
  priceUsd: Record<RegionId, number>;
}

export interface PricingRegion {
  id: RegionId;
  flag: string;
}

export type TierId = "free" | "payg" | "enterprise";

export type PricingTier =
  | { id: TierId; kind: "fixed";  amountUsd: number; featured?: boolean }
  | { id: TierId; kind: "prepay"; amountUsd: number; featured?: boolean }
  | { id: TierId; kind: "from";   fromResource: string; featured?: boolean }
  | { id: TierId; kind: "custom"; featured?: boolean };

export interface FreeTierConfig {
  requests: number;
  computeGbS: number;
}

export interface PricingConfig {
  baseCurrency: string;
  regions: PricingRegion[];
  resources: PricingResource[];
  freeTier: FreeTierConfig;
  tiers: PricingTier[];
}

// ── Extended config (calculator + competitors) ──────────────────────────────

export interface ExecutionMode {
  id: string;
  label: string;
  description: string;
  requestsResourceId: string;
  computeResourceId: string;
}

export interface PaygCompetitor {
  id: string;
  name: string;
  type: "payg";
  coldStartMs: number;
  freeTierRequests: number;
  freeTierGbS: number;
  pricePerMReqUsd: number;
  pricePerGbSUsd: number;
  maxRamMb?: number;
  baselineRamMb?: number;
}

export interface VPSTier {
  maxRps: number | null;
  priceUsdMonth: number;
  label: string;
}

export interface VPSCompetitor {
  id: string;
  name: string;
  type: "vps";
  tiers: VPSTier[];
}

export type Competitor = PaygCompetitor | VPSCompetitor;

export interface ExtendedPricingConfig extends PricingConfig {
  executionModes: ExecutionMode[];
  optimizationRps: number;
  competitors: Competitor[];
}

export const pricingConfig = raw as unknown as ExtendedPricingConfig;

export function resourcePrice(resourceId: string, region: RegionId): number {
  const res = pricingConfig.resources.find((r) => r.id === resourceId);
  return res ? res.priceUsd[region] : 0;
}
