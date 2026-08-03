import { useState, useMemo, useCallback, useEffect, useId } from "react";
import { useLocale } from "../../context/LocaleContext";
import { useTheme } from "../../context/ThemeContext";
import {
  pricingConfig,
  resourcePrice,
  type ExtendedPricingConfig,
  type RegionId,
  type Competitor,
} from "../../content/pricing";

// ─── Config ──────────────────────────────────────────────────────────────────
const SECONDS_PER_MONTH = 2_592_000;
const SERVICE_COLORS = ["#22c55e", "#0C8CE9", "#a78bfa", "#fb923c", "#fbbf24"] as const;
const MEM_TIERS = [128, 256, 512, 1024] as const;

// Cold start overhead by mode
const COLD_START_WASM_MS = 5;
const COLD_START_MVM_MS = 50;

const { requests: FREE_REQUESTS, computeGbS: FREE_COMPUTE_GBS } = pricingConfig.freeTier;
const { executionModes, optimizationRps, competitors } =
  pricingConfig as ExtendedPricingConfig;

const wasmMode = executionModes.find((m) => m.id === "wasm")!;
const microvmMode = executionModes.find((m) => m.id === "microvm")!;

// ─── Helpers ─────────────────────────────────────────────────────────────────
const REQ_MIN = 1_000;
const REQ_MAX = 100_000_000_000;

function sliderToRequests(s: number): number {
  return Math.round(REQ_MIN * Math.pow(REQ_MAX / REQ_MIN, s / 100));
}
function requestsToSlider(r: number): number {
  return Math.round((Math.log(r / REQ_MIN) / Math.log(REQ_MAX / REQ_MIN)) * 100);
}
function fmtReq(n: number): string {
  if (n >= 1_000_000_000) return `${+(n / 1_000_000_000).toFixed(1)}B`;
  if (n >= 1_000_000) return `${+(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${Math.round(n / 1_000)}K`;
  return String(n);
}
function fmtRps(rps: number): string {
  if (rps < 0.1) return `${(rps * 60).toFixed(1)}/min`;
  if (rps >= 1000) return `${(rps / 1000).toFixed(1)}k RPS`;
  return `${rps.toFixed(rps < 10 ? 2 : 1)} RPS`;
}
function ceilMemTier(mb: number): number {
  return MEM_TIERS.find((t) => t >= mb) ?? 1024;
}

function calc21CloudTotal(
  totalRequests: number,
  totalWasmComputeGbS: number,
  totalMvmComputeGbS: number,
  region: RegionId,
  optimized: boolean
): number {
  const mode = optimized ? microvmMode : wasmMode;
  const totalComputeGbS = optimized ? totalMvmComputeGbS : totalWasmComputeGbS;
  const billableCompute = Math.max(0, totalComputeGbS - FREE_COMPUTE_GBS);
  const billableReqs = Math.max(0, totalRequests - FREE_REQUESTS);
  return (
    billableCompute * resourcePrice(mode.computeResourceId, region) +
    (billableReqs / 1_000_000) * resourcePrice(mode.requestsResourceId, region)
  );
}

interface CompetitorResult {
  id: string;
  name: string;
  type: Competitor["type"];
  cost: number;
  tierLabel?: string;
  coldStartMs?: number;
  reqFraction?: number;
}

function calcCompetitor(
  comp: Competitor,
  totalRequests: number,
  services: ServiceItem[],
  _region: RegionId
): CompetitorResult {
  if (comp.type === "payg") {
    let totalComputeGbS = 0;
    for (const svc of services) {
      const reqs = sliderToRequests(svc.reqSlider);
      const effectiveExecSec = (svc.execMs + comp.coldStartMs) / 1000;
      const billedMemGB = ceilMemTier(svc.memMb + (comp.baselineRamMb ?? 0)) / 1024;
      totalComputeGbS += reqs * effectiveExecSec * billedMemGB;
    }
    const billableReqs = Math.max(0, totalRequests - comp.freeTierRequests);
    const billableCompute = Math.max(0, totalComputeGbS - comp.freeTierGbS);
    const reqCost = (billableReqs / 1_000_000) * comp.pricePerMReqUsd;
    const compCost = billableCompute * comp.pricePerGbSUsd;
    const totalCost = reqCost + compCost;
    return {
      id: comp.id,
      name: comp.name,
      type: "payg",
      cost: totalCost,
      coldStartMs: comp.coldStartMs,
      reqFraction: totalCost > 0 ? reqCost / totalCost : 0,
    };
  }
  const totalRps = totalRequests / SECONDS_PER_MONTH;
  const tier =
    comp.tiers.find((t) => t.maxRps === null || totalRps <= t.maxRps) ??
    comp.tiers[comp.tiers.length - 1];
  return {
    id: comp.id,
    name: comp.name,
    type: "vps",
    cost: tier.priceUsdMonth,
    tierLabel: tier.label,
    reqFraction: 0,
  };
}

// ─── Service item ─────────────────────────────────────────────────────────────
interface ServiceItem {
  id: string;
  name: string;
  reqSlider: number;
  memMb: number;
  execMs: number;
}

const DEFAULT_MEM_MB = 50;
const DEFAULT_EXEC_MS = 20;

// ─── Toggle switch ────────────────────────────────────────────────────────────
function Toggle({
  checked,
  onChange,
  disabled,
}: {
  checked: boolean;
  onChange: () => void;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={onChange}
      disabled={disabled}
      className={`relative shrink-0 h-7 w-12 rounded-full transition-colors duration-200 disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-green/50 ${
        checked && !disabled
          ? "bg-brand-green"
          : "bg-gray-200 dark:bg-white/15"
      }`}
    >
      <span
        className={`absolute top-0.5 left-0.5 size-6 rounded-full bg-white shadow-md transition-transform duration-200 ${
          checked && !disabled ? "translate-x-5" : "translate-x-0"
        }`}
      />
    </button>
  );
}

// ─── Parse initial state from URL params ─────────────────────────────────────
function parseUrlParams(): { reqSlider?: number; memMb?: number; execMs?: number; region?: string } {
  const p = new URLSearchParams(window.location.search);
  const out: { reqSlider?: number; memMb?: number; execMs?: number; region?: string } = {};
  const req = Number(p.get("req"));
  if (req > 0) out.reqSlider = requestsToSlider(req);
  const mem = Number(p.get("mem"));
  if (mem > 0) out.memMb = mem;
  const exec = Number(p.get("exec"));
  if (exec > 0) out.execMs = exec;
  const r = p.get("region");
  if (r) out.region = r;
  return out;
}

// ─── Main component ───────────────────────────────────────────────────────────
export function PricingCalculator() {
  const uid = useId();
  const { dict, region, price, setRegion } = useLocale();
  const { theme } = useTheme();
  const L = theme === "light";

  const [wasmEnabled, setWasmEnabled] = useState(true);
  const [microvmSwitchEnabled, setMicrovmSwitchEnabled] = useState(true);

  const initParams = useMemo(() => parseUrlParams(), []);

  const [services, setServices] = useState<ServiceItem[]>([
    {
      id: `${uid}-0`,
      name: "Your app",
      reqSlider: initParams.reqSlider ?? requestsToSlider(12_000_000),
      memMb: initParams.memMb ?? DEFAULT_MEM_MB,
      execMs: initParams.execMs ?? DEFAULT_EXEC_MS,
    },
  ]);

  // Apply region from URL on mount
  useEffect(() => {
    if (initParams.region) {
      const validRegions: RegionId[] = pricingConfig.regions.map((r) => r.id);
      if (validRegions.includes(initParams.region as RegionId)) {
        setRegion(initParams.region as RegionId);
      }
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Sync calculator state back to URL (replaceState, no history entry)
  useEffect(() => {
    const svc = services[0];
    const p = new URLSearchParams(window.location.search);
    p.set("req", String(sliderToRequests(svc.reqSlider)));
    p.set("mem", String(svc.memMb));
    p.set("exec", String(svc.execMs));
    p.set("region", region);
    const newUrl = `${window.location.pathname}?${p.toString()}${window.location.hash}`;
    window.history.replaceState(null, "", newUrl);
  }, [services, region]);

  const addService = useCallback(() => {
    setServices((prev) => [
      ...prev,
      {
        id: `${uid}-${prev.length}-${Math.random()}`,
        name: `Service ${prev.length + 1}`,
        reqSlider: requestsToSlider(1_000_000),
        memMb: DEFAULT_MEM_MB,
        execMs: DEFAULT_EXEC_MS,
      },
    ]);
  }, [uid]);

  const removeService = useCallback((id: string) => {
    setServices((prev) => (prev.length > 1 ? prev.filter((s) => s.id !== id) : prev));
  }, []);

  const updateService = useCallback((id: string, patch: Partial<ServiceItem>) => {
    setServices((prev) => prev.map((s) => (s.id === id ? { ...s, ...patch } : s)));
  }, []);

  // ── Aggregates ──────────────────────────────────────────────────────────────
  const totalRequests = useMemo(
    () => services.reduce((sum, s) => sum + sliderToRequests(s.reqSlider), 0),
    [services]
  );
  const totalRps = totalRequests / SECONDS_PER_MONTH;
  const isOptimized = !wasmEnabled
    ? true
    : microvmSwitchEnabled
      ? totalRps >= optimizationRps
      : false;

  const { totalWasmComputeGbS, totalMvmComputeGbS } = useMemo(() => {
    let wasm = 0, mvm = 0;
    for (const svc of services) {
      const reqs = sliderToRequests(svc.reqSlider);
      const execSec = svc.execMs / 1000;
      wasm += reqs * execSec * (svc.memMb / 1024);
      mvm += reqs * execSec * (ceilMemTier(svc.memMb) / 1024);
    }
    return { totalWasmComputeGbS: wasm, totalMvmComputeGbS: mvm };
  }, [services]);

  const greenCost = useMemo(
    () => calc21CloudTotal(totalRequests, totalWasmComputeGbS, totalMvmComputeGbS, region, isOptimized),
    [totalRequests, totalWasmComputeGbS, totalMvmComputeGbS, region, isOptimized]
  );
  const grayCost = useMemo(
    () => calc21CloudTotal(totalRequests, totalWasmComputeGbS, totalMvmComputeGbS, region, false),
    [totalRequests, totalWasmComputeGbS, totalMvmComputeGbS, region]
  );

  const maxServiceRam = useMemo(
    () => Math.max(...services.map((s) => s.memMb)),
    [services]
  );

  const { rivalCosts, excludedCompetitors } = useMemo(() => {
    const excluded: { id: string; name: string; reason: string }[] = [];
    const results: CompetitorResult[] = [];
    for (const c of competitors) {
      const ramLimit = c.type === "payg" ? c.maxRamMb : undefined;
      if (ramLimit != null && maxServiceRam > ramLimit) {
        excluded.push({ id: c.id, name: c.name, reason: `Limited to ${ramLimit}MB RAM` });
      } else {
        results.push(calcCompetitor(c, totalRequests, services, region));
      }
    }
    return { rivalCosts: results, excludedCompetitors: excluded };
  }, [totalRequests, services, region, maxServiceRam]);

  const savingVsNoOpt = isOptimized && grayCost > 0 ? grayCost - greenCost : 0;
  const discountPct =
    isOptimized && grayCost > 0 ? Math.round((1 - greenCost / grayCost) * 100) : 0;

  const isFree = greenCost === 0;
  const mode = isOptimized ? microvmMode : wasmMode;
  const coldStartMs = isOptimized ? COLD_START_MVM_MS : COLD_START_WASM_MS;

  // ── Cost breakdown ──────────────────────────────────────────────────────────
  const { requestCost, computeCost, cloudReqFraction } = useMemo(() => {
    const totalComputeGbS = isOptimized ? totalMvmComputeGbS : totalWasmComputeGbS;
    const billableCompute = Math.max(0, totalComputeGbS - FREE_COMPUTE_GBS);
    const billableReqs = Math.max(0, totalRequests - FREE_REQUESTS);
    const rCost = (billableReqs / 1_000_000) * resourcePrice(mode.requestsResourceId, region);
    const cCost = billableCompute * resourcePrice(mode.computeResourceId, region);
    return {
      requestCost: rCost,
      computeCost: cCost,
      cloudReqFraction: greenCost > 0 ? rCost / greenCost : 0,
    };
  }, [greenCost, totalRequests, totalWasmComputeGbS, totalMvmComputeGbS, region, mode, isOptimized]);

  const allRows = [
    { id: "21cloud", name: "21 Cloud", cost: greenCost, highlight: true, type: undefined as string | undefined, tierLabel: undefined as string | undefined, coldStartMs: undefined as number | undefined, reqFraction: cloudReqFraction },
    ...rivalCosts.map((r) => ({ id: r.id, name: r.name, cost: r.cost, highlight: false, type: r.type as string, tierLabel: r.tierLabel, coldStartMs: r.coldStartMs, reqFraction: r.reqFraction ?? 0 })),
  ];
  const maxCost = Math.max(...allRows.map((r) => r.cost), 0.01);

  // ── Shared class helpers ────────────────────────────────────────────────────
  const panel = L
    ? "rounded-2xl border border-gray-200 bg-white shadow-sm"
    : "rounded-2xl border border-white/10 bg-white/[0.04]";
  const sectionLabel = L
    ? "text-[11px] font-semibold uppercase tracking-widest text-gray-400"
    : "text-[11px] font-semibold uppercase tracking-widest text-white/35";
  const divider = L ? "border-gray-100" : "border-white/8";
  const muted = L ? "text-gray-400" : "text-white/35";
  return (
    <div className={`space-y-3 ${L ? "text-gray-900" : "text-white"}`}>

      {/* ── Services ─────────────────────────────────────────────────────────── */}
      <div className={panel + " overflow-hidden"}>
        {/* Header */}
        <div className={`flex items-center justify-between px-5 py-3.5 border-b ${divider}`}>
          <p className={sectionLabel}>Your apps</p>
          <span className={`text-[11px] font-mono tabular-nums ${muted}`}>
            {fmtReq(totalRequests)} req/mo · {fmtRps(totalRps)}
          </span>
        </div>

        {/* Service rows */}
        <div className={`divide-y ${divider}`}>
          {services.map((svc, idx) => {
            const color = SERVICE_COLORS[idx % SERVICE_COLORS.length];
            const reqs = sliderToRequests(svc.reqSlider);
            const rps = reqs / SECONDS_PER_MONTH;

            return (
              <div key={svc.id} className="px-5 py-4">
                {/* Service name row */}
                <div className="flex items-center gap-2.5 mb-3">
                  <span className="size-2 rounded-full shrink-0" style={{ background: color }} />
                  <input
                    value={svc.name}
                    onChange={(e) => updateService(svc.id, { name: e.target.value })}
                    className={`flex-1 bg-transparent text-sm font-semibold outline-none min-w-0 ${L ? "text-gray-800 placeholder-gray-300" : "text-white/90 placeholder-white/25"}`}
                    placeholder="Service name"
                  />
                  <span className={`text-xs font-mono tabular-nums ${muted} hidden sm:block`}>{fmtRps(rps)}</span>
                  {services.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeService(svc.id)}
                      className={`transition-colors ${L ? "text-gray-300 hover:text-gray-500" : "text-white/20 hover:text-white/55"}`}
                      aria-label="Remove service"
                    >
                      <svg viewBox="0 0 16 16" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="2.5">
                        <path d="M4 4l8 8M12 4l-8 8" />
                      </svg>
                    </button>
                  )}
                </div>

                {/* Requests slider */}
                <div className="mb-4">
                  <div className="flex items-center justify-between mb-1.5">
                    <span className={`text-xs uppercase tracking-wider ${muted}`}>Requests / month</span>
                    <span className={`text-xs font-mono font-semibold tabular-nums ${L ? "text-gray-700" : "text-white/80"}`}>{fmtReq(reqs)}</span>
                  </div>
                  <input
                    type="range" min={0} max={100} value={svc.reqSlider}
                    onChange={(e) => updateService(svc.id, { reqSlider: Number(e.target.value) })}
                    className="calc-slider w-full"
                  />
                  <div className={`mt-0.5 flex justify-between text-[10px] font-mono ${muted}`}>
                    <span>1K</span><span>100B</span>
                  </div>
                </div>

                {/* RAM + Exec time row */}
                <div className="grid grid-cols-2 gap-5">
                  {/* RAM */}
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <span className={`text-xs uppercase tracking-wider ${muted}`}>RAM (used by the app itself)</span>
                      <span className={`text-[11px] font-mono tabular-nums ${L ? "text-gray-600" : "text-white/60"}`}>{svc.memMb} MB</span>
                    </div>
                    <input
                      type="range" min={8} max={4096} step={8} value={svc.memMb}
                      onChange={(e) => updateService(svc.id, { memMb: Number(e.target.value) })}
                      className="calc-slider w-full"
                    />
                    <div className={`mt-0.5 flex justify-between text-[10px] font-mono ${muted}`}>
                      <span>8</span><span>4096 MB</span>
                    </div>
                  </div>

                  {/* Avg runtime */}
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <span className={`text-xs uppercase tracking-wider ${muted}`}>Avg run time (of the app itself)</span>
                      <span className={`text-[11px] font-mono tabular-nums ${L ? "text-gray-600" : "text-white/60"}`}>{svc.execMs} ms</span>
                    </div>
                    <input
                      type="range" min={1} max={5000} step={1} value={svc.execMs}
                      onChange={(e) => updateService(svc.id, { execMs: Number(e.target.value) })}
                      className="calc-slider w-full"
                    />
                    <div className={`mt-0.5 flex justify-between text-[10px] font-mono ${muted}`}>
                      <span>1ms</span><span>5s</span>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Add service */}
        <div className={`px-5 py-3 border-t ${divider}`}>
          <button
            type="button"
            onClick={addService}
            className={`flex items-center gap-1.5 text-xs transition-colors ${L ? "text-gray-400 hover:text-gray-700" : "text-white/35 hover:text-white/65"}`}
          >
            <svg viewBox="0 0 16 16" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="2.5">
              <path d="M8 3v10M3 8h10" />
            </svg>
            Add service
          </button>
        </div>
      </div>

      {/* ── Estimate + Execution ─────────────────────────────────────────────── */}
      <div className={panel + " overflow-hidden"}>

        {/* Price + breakdown — full width, no dead space */}
        <div className="px-5 py-5">
          <div className="flex items-start justify-between gap-4 flex-wrap">
            <div>
              <p className={`text-xs uppercase tracking-widest mb-2 ${muted}`}>{dict.calc.total}</p>
              {isFree ? (
                <p className="text-5xl font-bold text-brand-green">Free</p>
              ) : (
                <p className={`text-5xl font-bold tabular-nums leading-none ${L ? "text-gray-900" : "text-white"}`}>
                  {price(greenCost)}
                  <span className={`text-lg font-normal ml-1.5 ${muted}`}>/mo</span>
                </p>
              )}
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold border ${
                  isOptimized
                    ? "bg-brand-green/10 text-brand-green border-brand-green/25"
                    : L ? "bg-gray-100 text-gray-500 border-gray-200" : "bg-white/6 text-white/50 border-white/12"
                }`}>
                  <span className={`size-1.5 rounded-full ${isOptimized ? "bg-brand-green animate-pulse" : L ? "bg-gray-300" : "bg-white/30"}`} />
                  {mode.label}
                </span>
                <span className="text-xs text-brand-green">+{coldStartMs}ms cold start</span>
                {isOptimized && savingVsNoOpt > 0 && (
                  <span className={`text-xs ${muted}`}>{discountPct}% cheaper vs WASM-only</span>
                )}
              </div>
            </div>

            {/* Breakdown aligned right */}
            <div className={`space-y-2 min-w-[160px]`}>
              <div className="flex items-center justify-between gap-6">
                <span className={`text-sm ${muted}`}>Requests</span>
                <span className={`text-sm font-mono tabular-nums ${L ? "text-gray-700" : "text-white/70"}`}>
                  {requestCost === 0 ? <span className="text-brand-green text-xs">free tier</span> : price(requestCost)}
                </span>
              </div>
              <div className="flex items-center justify-between gap-6">
                <span className={`text-sm ${muted}`}>Compute (GB·s)</span>
                <span className={`text-sm font-mono tabular-nums ${L ? "text-gray-700" : "text-white/70"}`}>
                  {computeCost === 0 ? <span className="text-brand-green text-xs">free tier</span> : price(computeCost)}
                </span>
              </div>
              {isOptimized && savingVsNoOpt > 0 && (
                <div className="flex items-center justify-between gap-6">
                  <span className="text-sm text-brand-green">Scale discount</span>
                  <span className="text-sm font-mono tabular-nums text-brand-green">−{price(savingVsNoOpt)}</span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Mode cards with integrated toggles — fills the space */}
        <div className={`border-t ${divider} grid grid-cols-1 sm:grid-cols-2`}>
          {/* Low Load */}
          {(() => {
            const m = executionModes.find((x) => x.id === "wasm")!;
            const active = mode.id === m.id;
            return (
              <div className={`px-5 py-4 flex items-start gap-4 ${active ? L ? "bg-brand-green/5" : "bg-brand-green/5" : ""}`}>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    {active && <span className="size-2 rounded-full bg-brand-green shrink-0" />}
                    <span className={`text-sm font-semibold ${L ? "text-gray-800" : "text-white/90"}`}>{m.label}</span>
                  </div>
                  <p className={`text-xs leading-relaxed ${muted}`}>{m.description}</p>
                  <p className={`mt-1.5 text-xs font-mono tabular-nums ${L ? "text-gray-400" : "text-white/40"}`}>
                    {price(resourcePrice(m.requestsResourceId, region))}/1M req · {price(resourcePrice(m.computeResourceId, region))}/GB·s
                  </p>
                </div>
                <Toggle checked={wasmEnabled} onChange={() => setWasmEnabled((v) => !v)} />
              </div>
            );
          })()}

          {/* Normal */}
          {(() => {
            const m = executionModes.find((x) => x.id === "microvm")!;
            const active = mode.id === m.id;
            const disabled = !wasmEnabled;
            return (
              <div className={`px-5 py-4 flex items-start gap-4 border-t sm:border-t-0 sm:border-l ${divider} ${active ? L ? "bg-brand-green/5" : "bg-brand-green/5" : ""} ${disabled ? "opacity-50" : ""}`}>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    {active && <span className="size-2 rounded-full bg-brand-green shrink-0" />}
                    <span className={`text-sm font-semibold ${L ? "text-gray-800" : "text-white/90"}`}>{m.label}</span>
                  </div>
                  <p className={`text-xs leading-relaxed ${muted}`}>{m.description}</p>
                  <p className={`mt-1.5 text-xs font-mono tabular-nums ${L ? "text-gray-400" : "text-white/40"}`}>
                    {price(resourcePrice(m.requestsResourceId, region))}/1M req · {price(resourcePrice(m.computeResourceId, region))}/GB·s
                  </p>
                </div>
                <Toggle checked={microvmSwitchEnabled} onChange={() => setMicrovmSwitchEnabled((v) => !v)} disabled={!wasmEnabled} />
              </div>
            );
          })()}
        </div>
      </div>

      {/* ── Competitor comparison ─────────────────────────────────────────────── */}
      <div className={panel + " p-5"}>
        <div className="flex items-center justify-between mb-5">
          <p className={sectionLabel}>vs. other providers</p>
          <div className={`flex items-center gap-4 text-xs font-mono ${muted}`}>
            <span className="flex items-center gap-1.5">
              <span className="inline-block h-3 w-3 rounded-sm bg-red-400" />
              requests
            </span>
            <span className="flex items-center gap-1.5">
              <span className={`inline-block h-3 w-3 rounded-sm ${L ? "bg-gray-300" : "bg-white/25"}`} />
              compute
            </span>
          </div>
        </div>

        <div className="space-y-4">
          {allRows.map((row) => {
            const totalPct = Math.min(Math.max((row.cost / maxCost) * 100, row.cost > 0 ? 1 : 0), 100);
            const reqPct = totalPct * (row.reqFraction ?? 0);
            const compPct = totalPct - reqPct;
            const isFreeRow = row.cost === 0;

            return (
              <div key={row.id} className="grid grid-cols-[minmax(100px,140px)_1fr_80px] items-center gap-3">
                <div>
                  <span className={`text-sm font-medium block leading-tight ${row.highlight ? "text-brand-green" : L ? "text-gray-700" : "text-white/65"}`}>
                    {row.name}
                    {row.tierLabel && (
                      <span className={`ml-1 text-xs font-normal ${muted}`}>{row.tierLabel}</span>
                    )}
                  </span>
                  {row.coldStartMs !== undefined && (
                    <span className="text-xs font-mono text-orange-400/80">+{row.coldStartMs}ms cold</span>
                  )}
                  {row.highlight && (
                    <span className="text-xs font-mono text-brand-green">+{coldStartMs}ms cold</span>
                  )}
                </div>

                <div className={`relative h-6 rounded-md overflow-hidden ${L ? "bg-gray-100" : "comp-bar-track"}`}>
                  {isFreeRow ? (
                    <div className="absolute left-0 top-0 h-full w-0.5 bg-brand-green rounded-full" />
                  ) : row.highlight ? (
                    <>
                      <div className="absolute left-0 top-0 h-full bg-green-700 transition-all duration-500" style={{ width: `${reqPct}%` }} />
                      <div className="absolute top-0 h-full bg-brand-green transition-all duration-500" style={{ left: `${reqPct}%`, width: `${compPct}%` }} />
                    </>
                  ) : (
                    <>
                      <div className="absolute left-0 top-0 h-full bg-red-400 transition-all duration-500" style={{ width: `${reqPct}%` }} />
                      <div className={`absolute top-0 h-full transition-all duration-500 ${L ? "bg-gray-300" : "bg-white/25"}`} style={{ left: `${reqPct}%`, width: `${compPct}%` }} />
                    </>
                  )}
                </div>

                <div className="text-right">
                  <span className={`font-mono text-sm tabular-nums font-semibold ${row.highlight ? "text-brand-green" : L ? "text-gray-500" : "text-white/50"}`}>
                    {isFreeRow ? "free" : `$${row.cost.toFixed(2)}/mo`}
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        {excludedCompetitors.length > 0 && (
          <div className={`mt-4 pt-4 border-t ${divider} space-y-2`}>
            {excludedCompetitors.map((ex) => (
              <div key={ex.id} className="flex items-center gap-2">
                <svg viewBox="0 0 16 16" className="size-4 shrink-0 text-orange-400" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="8" cy="8" r="6" />
                  <path d="M8 5v3M8 10.5v.5" strokeLinecap="round" />
                </svg>
                <p className={`text-xs ${muted}`}>
                  <span className="font-medium">{ex.name}</span> excluded — {ex.reason}
                </p>
              </div>
            ))}
          </div>
        )}

        <div className={`mt-4 flex flex-col sm:flex-row sm:items-center gap-3 sm:justify-between`}>
          <p className={`text-xs leading-relaxed ${muted}`}>
            PayG providers include avg cold start overhead in compute billing.
          </p>
          <a
            href="#compare"
            className={`flex items-center gap-1 text-xs font-medium transition-colors ${L ? "text-gray-400 hover:text-gray-700" : "text-white/30 hover:text-white/65"}`}
          >
            full comparison
            <svg viewBox="0 0 16 16" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M8 3v10M3 10l5 5 5-5" />
            </svg>
          </a>
        </div>
      </div>
    </div>
  );
}
