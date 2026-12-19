/**
 * Benchmark records transcribed from runtime/bench/RESULTS.md
 * (github.com/21-ci/runtime, file last changed 2026-11-06, commit-date of the
 * results file; entries below are dated per their own headings).
 * Values are copied as published; nothing is derived, averaged or estimated.
 * A null means the source table has no value for that cell.
 * All runs: one MacBook Air M4 (10 cores, fanless), oha load generator on the
 * same machine, release builds. No cloud, Linux or x86_64 figures exist.
 */

export const BENCH_SOURCE = {
  file: "bench/RESULTS.md",
  url: "https://github.com/21-ci/runtime/blob/main/bench/RESULTS.md",
  method: "https://github.com/21-ci/runtime/blob/main/bench/bench.sh",
  repo: "21-ci/runtime",
  retrieved: "2026-12-19",
} as const;

export type ServiceId = "deno-hello" | "deno-sql-todo-get" | "wasm-hello";

export const SERVICE_LABEL: Record<ServiceId, string> = {
  "deno-hello": "Deno `hello`",
  "deno-sql-todo-get": "Deno `sql-todo` GET",
  "wasm-hello": "WASM `hello`",
};

export interface Cell {
  /** Successful responses per second (ok/s). */
  rps: number;
  /** p50 latency in ms, when the source gives it. */
  p50Ms: number | null;
  /** p99 latency in ms, when the source gives it. */
  p99Ms: number | null;
  /** Share of 429 responses in percent, only where the source states it. */
  rejected429Pct: number | null;
  /** True where the source says "all 200". */
  allOk: boolean;
}

const c = (
  rps: number,
  o: Partial<Omit<Cell, "rps">> = {},
): Cell => ({ rps, p50Ms: null, p99Ms: null, rejected429Pct: null, allOk: false, ...o });

export interface ThroughputRow {
  service: ServiceId;
  concurrency: 1 | 16 | 64 | 256;
  before: Cell;
  after: Cell;
  afterWarm: Cell;
}

export const THROUGHPUT = {
  id: "2026-10-07",
  title: "Throughput before and after the scheduler changes",
  date: "2026-10-07",
  setup:
    "Release builds, MacBook Air M4 (10 cores, fanless), oha on the same machine, unlimited `bench` plan, `balanced` profile, 6 s per pass.",
  variants: {
    before: "Part A binary (6c610a2), re-run right before the after runs.",
    after: "c51c30a with the default config.",
    afterWarm:
      "bench/rt-warm.toml: deno.reuse_isolates = true, deno.isolate_pool_per_p = 4, wasm.reuse_instances = true (per-service opt-ins; the min_latency profile turns them on by default).",
  },
  unit: "successful responses per second; p50 in ms where published",
  caveats: [
    "One machine and one pass of 6 s per cell; no variance or repeat count is published for this table.",
    "`sql-todo` changed between the two binaries: its GET is read-only in the later one, so Deno `sql-todo` rows are not like-for-like.",
    "The `sql-todo` warm run drops after c=16 because the fair blocking pool caps one tenant at floor(blocking_share x threads) = 2 of 10 threads; the source lists this as a follow-up.",
    "Cells where requests were rejected with 429 count only successful responses.",
  ],
  rows: [
    { service: "deno-hello", concurrency: 1, before: c(350, { p50Ms: 2.72 }), after: c(458, { p50Ms: 2.05 }), afterWarm: c(6563, { p50Ms: 0.11 }) },
    { service: "deno-hello", concurrency: 16, before: c(865, { p50Ms: 17.7 }), after: c(890, { p50Ms: 17.6 }), afterWarm: c(25274, { p50Ms: 0.52 }) },
    { service: "deno-hello", concurrency: 64, before: c(1077, { p50Ms: 57.7 }), after: c(1012, { p50Ms: 59.4 }), afterWarm: c(21137, { p50Ms: 1.57 }) },
    { service: "deno-hello", concurrency: 256, before: c(338, { rejected429Pct: 99.6 }), after: c(1193, { allOk: true }), afterWarm: c(22672, { allOk: true }) },
    { service: "deno-sql-todo-get", concurrency: 1, before: c(223), after: c(272), afterWarm: c(4645) },
    { service: "deno-sql-todo-get", concurrency: 16, before: c(479), after: c(672), afterWarm: c(10754) },
    { service: "deno-sql-todo-get", concurrency: 64, before: c(537), after: c(983), afterWarm: c(5446) },
    { service: "deno-sql-todo-get", concurrency: 256, before: c(100, { rejected429Pct: 99.9 }), after: c(890, { allOk: true }), afterWarm: c(4642, { allOk: true }) },
    { service: "wasm-hello", concurrency: 1, before: c(6775, { p50Ms: 0.13 }), after: c(9985, { p50Ms: 0.08 }), afterWarm: c(10847, { p50Ms: 0.08 }) },
    { service: "wasm-hello", concurrency: 16, before: c(19066, { p50Ms: 0.78 }), after: c(30929, { p50Ms: 0.39 }), afterWarm: c(47656, { p50Ms: 0.28 }) },
    { service: "wasm-hello", concurrency: 64, before: c(16521), after: c(34814), afterWarm: c(54022) },
    { service: "wasm-hello", concurrency: 256, before: c(12301, { rejected429Pct: 83 }), after: c(35904, { allOk: true }), afterWarm: c(61754, { allOk: true }) },
  ] as ThroughputRow[],
  nodeThreadsAfterRun: { before: 341, after: 58, afterWarm: 58 },
} as const;

export interface BranchingRow {
  service: ServiceId;
  concurrency: 1 | 16 | 64 | 256;
  /** Round A: before, after, 3 times, all levels. Cells are median of 3: rps and p99 ms. */
  a: { before: Cell; after: Cell; rpsRatio: number; p99Ratio: number };
  /** Round B: after, before, before, after, after, before; no c=16. */
  b: { before: Cell; after: Cell; rpsRatio: number; p99Ratio: number } | null;
}

const m = (rps: number, p99Ms: number) => c(rps, { p99Ms, allOk: true });

export const BRANCHING = {
  id: "2026-11-05-branching",
  title: "Branching services overhead check (design §8)",
  date: "2026-11-05",
  setup:
    "MacBook Air M4 (10 cores, fanless), bench/rt.toml, 6 s per pass, release builds. before = f3b7ede (built from git archive); after = 1964bfa plus the then-uncommitted working tree (T7, F1, F2). Every pass answered 200, with no admission rejects and 62 threads in both binaries.",
  unit: "median of 3 runs: successful responses per second, then p99 in ms",
  thresholds: "rps >= 0.98x and p99 <= 1.05x",
  verdict:
    "The section 8 thresholds are not met as written: 5 of 12 lines fail in round A, 4 of 9 in round B. No regression is shown either, and this bench cannot settle it.",
  caveats: [
    "The same binary varies by up to about 30 % in rps between runs of one round, far more than the 2 % threshold, and the first run after a rest tends to be fastest.",
    "Reversing the run order turned Deno `hello` c=256, `sql-todo` c=256 and WASM c=256 from misses into wins.",
    "Lines that miss in both rounds: Deno `hello` c=64 and `sql-todo` c=1. A small real cost there is not ruled out.",
    "WASM c=1 p99 is one step of the 0.01 ms rounding.",
  ],
  rows: [
    { service: "deno-hello", concurrency: 1, a: { before: m(605, 2.15), after: m(627, 2.23), rpsRatio: 1.036, p99Ratio: 1.037 }, b: { before: m(660, 2.10), after: m(611, 2.17), rpsRatio: 0.926, p99Ratio: 1.033 } },
    { service: "deno-hello", concurrency: 16, a: { before: m(1259, 22.59), after: m(1294, 23.11), rpsRatio: 1.028, p99Ratio: 1.023 }, b: null },
    { service: "deno-hello", concurrency: 64, a: { before: m(1322, 83.88), after: m(1269, 76.05), rpsRatio: 0.960, p99Ratio: 0.907 }, b: { before: m(1450, 58.88), after: m(1408, 63.70), rpsRatio: 0.971, p99Ratio: 1.082 } },
    { service: "deno-hello", concurrency: 256, a: { before: m(1353, 296.95), after: m(1311, 325.69), rpsRatio: 0.969, p99Ratio: 1.097 }, b: { before: m(1255, 347.51), after: m(1429, 280.06), rpsRatio: 1.139, p99Ratio: 0.806 } },
    { service: "deno-sql-todo-get", concurrency: 1, a: { before: m(361, 3.52), after: m(343, 4.30), rpsRatio: 0.950, p99Ratio: 1.222 }, b: { before: m(358, 3.29), after: m(355, 3.48), rpsRatio: 0.992, p99Ratio: 1.058 } },
    { service: "deno-sql-todo-get", concurrency: 16, a: { before: m(1058, 32.69), after: m(1128, 25.19), rpsRatio: 1.066, p99Ratio: 0.771 }, b: null },
    { service: "deno-sql-todo-get", concurrency: 64, a: { before: m(1160, 110.48), after: m(1173, 101.67), rpsRatio: 1.011, p99Ratio: 0.920 }, b: { before: m(1205, 98.33), after: m(1231, 83.82), rpsRatio: 1.022, p99Ratio: 0.852 } },
    { service: "deno-sql-todo-get", concurrency: 256, a: { before: m(1227, 330.42), after: m(1174, 352.04), rpsRatio: 0.957, p99Ratio: 1.065 }, b: { before: m(1162, 285.96), after: m(1265, 268.70), rpsRatio: 1.089, p99Ratio: 0.940 } },
    { service: "wasm-hello", concurrency: 1, a: { before: m(11215, 0.15), after: m(11136, 0.11), rpsRatio: 0.993, p99Ratio: 0.733 }, b: { before: m(11613, 0.10), after: m(11391, 0.11), rpsRatio: 0.981, p99Ratio: 1.100 } },
    { service: "wasm-hello", concurrency: 16, a: { before: m(38174, 1.06), after: m(38532, 1.05), rpsRatio: 1.009, p99Ratio: 0.991 }, b: null },
    { service: "wasm-hello", concurrency: 64, a: { before: m(37664, 6.40), after: m(39488, 5.35), rpsRatio: 1.048, p99Ratio: 0.836 }, b: { before: m(41355, 5.42), after: m(44712, 4.53), rpsRatio: 1.081, p99Ratio: 0.836 } },
    { service: "wasm-hello", concurrency: 256, a: { before: m(42723, 14.79), after: m(37564, 14.82), rpsRatio: 0.879, p99Ratio: 1.002 }, b: { before: m(40913, 16.28), after: m(43351, 14.78), rpsRatio: 1.060, p99Ratio: 0.908 } },
  ] as BranchingRow[],
} as const;

export const STATS_RING = {
  id: "2026-11-05-stats-ring",
  title: "Stats ring compaction",
  date: "2026-11-05",
  setup:
    "`cargo test -p rt-obs --release --test stats_memory -- --ignored --nocapture`, MacBook Air M4. Heap held by one service after 24 h of traffic (counting allocator, not process RSS), exec latencies 20-100 ms.",
  caveats: ["Heap bytes from a counting allocator in a test, not process RSS and not a live load."],
  rows: [
    { load: "60 req/min", ringMB: 32.8, ringBuckets: 1439, compactedMB: 2.86, compactedBuckets: 151, savingPct: 91.3, mergeBeforeUs: 72, mergeAfterUs: 43 },
    { load: "6,000 req/min", ringMB: 37.2, ringBuckets: 1439, compactedMB: 3.32, compactedBuckets: 151, savingPct: 91.1, mergeBeforeUs: 202, mergeAfterUs: 207 },
  ],
} as const;

/** Dimensions actually present in the published data. */
export const BENCH_DIMENSIONS = {
  hardware: ["MacBook Air M4 (10 cores, fanless)"],
  services: ["deno-hello", "deno-sql-todo-get", "wasm-hello"] as ServiceId[],
  concurrency: [1, 16, 64, 256] as const,
} as const;
