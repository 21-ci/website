import { useMemo, useState, type ReactNode } from "react";
import { useLocation } from "react-router-dom";
import { Container } from "../components/ui/Container";
import {
  BENCH_DIMENSIONS,
  BENCH_SOURCE,
  BRANCHING,
  SERVICE_LABEL,
  STATS_RING,
  THROUGHPUT,
  type Cell,
  type ServiceId,
} from "../content/benchmarkData";
import {
  RELEASE,
  assetUrl,
  releaseAssets,
  type ReleaseAsset,
} from "../content/releases";

const nf = new Intl.NumberFormat("en-US");

function fmtCell(x: Cell, latency: "p50" | "p99") {
  const lat = latency === "p50" ? x.p50Ms : x.p99Ms;
  const parts = [nf.format(x.rps)];
  if (lat !== null) parts.push(`(${lat} ms ${latency})`);
  if (x.rejected429Pct !== null) parts.push(`${x.rejected429Pct} % 429`);
  if (x.allOk) parts.push("all 200");
  return parts.join(" ");
}

function fmtSize(bytes: number) {
  return bytes >= 1e6 ? `${(bytes / 1e6).toFixed(1)} MB` : `${(bytes / 1e3).toFixed(1)} kB`;
}

function Select<T extends string | number>(props: {
  label: string;
  value: T | "all";
  options: readonly T[];
  onChange: (v: T | "all") => void;
}) {
  return (
    <label className="flex flex-col gap-1 text-xs text-white/60">
      {props.label}
      <select
        className="rounded-lg border border-white/15 bg-ink px-3 py-2 text-sm text-white"
        value={String(props.value)}
        onChange={(e) => {
          const raw = e.target.value;
          const hit = props.options.find((o) => String(o) === raw);
          props.onChange(hit === undefined ? "all" : hit);
        }}
      >
        <option value="all">All</option>
        {props.options.map((o) => (
          <option key={String(o)} value={String(o)}>
            {String(o)}
          </option>
        ))}
      </select>
    </label>
  );
}

function Th({ children }: { children: ReactNode }) {
  return <th className="px-3 py-2 text-left font-medium text-white/60">{children}</th>;
}
function Td({ children, strong }: { children: ReactNode; strong?: boolean }) {
  return (
    <td className={`whitespace-nowrap px-3 py-2 tabular-nums ${strong ? "font-semibold" : ""}`}>
      {children}
    </td>
  );
}

function Caveats({ items }: { items: readonly string[] }) {
  return (
    <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-white/65">
      {items.map((t) => (
        <li key={t}>{t}</li>
      ))}
    </ul>
  );
}

function Benchmarks() {
  const [service, setService] = useState<ServiceId | "all">("all");
  const [conc, setConc] = useState<number | "all">("all");
  const keep = (s: ServiceId, c: number) =>
    (service === "all" || s === service) && (conc === "all" || c === conc);

  return (
    <>
      <Container as="section" className="pb-6 pt-20 sm:pt-28">
        <p className="text-sm font-medium uppercase tracking-widest text-brand-green">Benchmarks</p>
        <h1 className="mt-4 max-w-3xl text-4xl font-semibold tracking-tight sm:text-5xl">
          Published runtime measurements, with their caveats
        </h1>
        <p className="mt-6 max-w-2xl text-lg text-white/75">
          These are the results the runtime repository publishes, copied as written. Every run is
          a single {BENCH_DIMENSIONS.hardware[0]} with the load generator on the same machine. There
          are no Linux, x86_64, cloud or competitor measurements here because none are published.
        </p>
        <p className="mt-4 text-sm text-white/60">
          Source:{" "}
          <a className="text-brand-blue hover:underline" href={BENCH_SOURCE.url} target="_blank" rel="noopener noreferrer">
            {BENCH_SOURCE.repo} {BENCH_SOURCE.file}
          </a>
          , method{" "}
          <a className="text-brand-blue hover:underline" href={BENCH_SOURCE.method} target="_blank" rel="noopener noreferrer">
            bench/bench.sh
          </a>
          , read {BENCH_SOURCE.retrieved}. Not re-run for this page.
        </p>
        <div className="mt-8 flex flex-wrap gap-4">
          <Select label="Service" value={service} options={BENCH_DIMENSIONS.services} onChange={setService} />
          <Select label="Concurrency (c)" value={conc} options={BENCH_DIMENSIONS.concurrency} onChange={setConc} />
        </div>
      </Container>

      <Container as="section" id="throughput" className="py-8">
        <h2 className="text-2xl font-semibold tracking-tight">
          {THROUGHPUT.title} <span className="text-base font-normal text-white/50">{THROUGHPUT.date}</span>
        </h2>
        <p className="mt-2 text-sm text-white/65">{THROUGHPUT.setup}</p>
        <p className="mt-2 text-sm text-white/65">Unit: {THROUGHPUT.unit}.</p>
        <ul className="mt-2 space-y-1 text-sm text-white/65">
          <li><b className="text-white/80">before:</b> {THROUGHPUT.variants.before}</li>
          <li><b className="text-white/80">after:</b> {THROUGHPUT.variants.after}</li>
          <li><b className="text-white/80">after, warm:</b> {THROUGHPUT.variants.afterWarm}</li>
        </ul>
        <div className="mt-4 overflow-x-auto rounded-2xl border border-white/10">
          <table className="w-full text-sm">
            <thead className="bg-white/[0.04]">
              <tr><Th>Service</Th><Th>c</Th><Th>before</Th><Th>after</Th><Th>after, warm</Th></tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {THROUGHPUT.rows.filter((r) => keep(r.service, r.concurrency)).map((r) => (
                <tr key={r.service + r.concurrency}>
                  <Td>{SERVICE_LABEL[r.service]}</Td>
                  <Td>{r.concurrency}</Td>
                  <Td>{fmtCell(r.before, "p50")}</Td>
                  <Td>{fmtCell(r.after, "p50")}</Td>
                  <Td strong>{fmtCell(r.afterWarm, "p50")}</Td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-2 text-sm text-white/65">
          Node threads after the run: {THROUGHPUT.nodeThreadsAfterRun.before} before, {THROUGHPUT.nodeThreadsAfterRun.after} after (all services, not filtered).
        </p>
        <Caveats items={THROUGHPUT.caveats} />
      </Container>

      <Container as="section" id="branching" className="py-8">
        <h2 className="text-2xl font-semibold tracking-tight">
          {BRANCHING.title} <span className="text-base font-normal text-white/50">{BRANCHING.date}</span>
        </h2>
        <p className="mt-2 text-sm text-white/65">{BRANCHING.setup}</p>
        <p className="mt-2 text-sm text-white/65">
          Unit: {BRANCHING.unit}. Thresholds: {BRANCHING.thresholds}. Ratios are after / before.
        </p>
        <div className="mt-4 overflow-x-auto rounded-2xl border border-white/10">
          <table className="w-full text-sm">
            <thead className="bg-white/[0.04]">
              <tr>
                <Th>Service</Th><Th>c</Th><Th>A before</Th><Th>A after</Th><Th>A rps, p99 ratio</Th>
                <Th>B before</Th><Th>B after</Th><Th>B rps, p99 ratio</Th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {BRANCHING.rows.filter((r) => keep(r.service, r.concurrency)).map((r) => (
                <tr key={r.service + r.concurrency}>
                  <Td>{SERVICE_LABEL[r.service]}</Td>
                  <Td>{r.concurrency}</Td>
                  <Td>{nf.format(r.a.before.rps)}, {r.a.before.p99Ms} ms</Td>
                  <Td>{nf.format(r.a.after.rps)}, {r.a.after.p99Ms} ms</Td>
                  <Td>{r.a.rpsRatio.toFixed(3)}, {r.a.p99Ratio.toFixed(3)}</Td>
                  <Td>{r.b ? `${nf.format(r.b.before.rps)}, ${r.b.before.p99Ms} ms` : "not run"}</Td>
                  <Td>{r.b ? `${nf.format(r.b.after.rps)}, ${r.b.after.p99Ms} ms` : "not run"}</Td>
                  <Td>{r.b ? `${r.b.rpsRatio.toFixed(3)}, ${r.b.p99Ratio.toFixed(3)}` : "not run"}</Td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-sm text-white/80">Verdict as published: {BRANCHING.verdict}</p>
        <Caveats items={BRANCHING.caveats} />
      </Container>

      <Container as="section" id="stats-ring" className="py-8">
        <h2 className="text-2xl font-semibold tracking-tight">
          {STATS_RING.title} <span className="text-base font-normal text-white/50">{STATS_RING.date}</span>
        </h2>
        <p className="mt-2 text-sm text-white/65">{STATS_RING.setup}</p>
        <div className="mt-4 overflow-x-auto rounded-2xl border border-white/10">
          <table className="w-full text-sm">
            <thead className="bg-white/[0.04]">
              <tr><Th>Load</Th><Th>1-minute ring</Th><Th>Compacted ring</Th><Th>Saving</Th><Th>Slowest merge, before / after</Th></tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {STATS_RING.rows.map((r) => (
                <tr key={r.load}>
                  <Td>{r.load}</Td>
                  <Td>{r.ringMB} MB, {nf.format(r.ringBuckets)} buckets</Td>
                  <Td>{r.compactedMB} MB, {r.compactedBuckets} buckets</Td>
                  <Td>{r.savingPct} %</Td>
                  <Td>{r.mergeBeforeUs} µs / {r.mergeAfterUs} µs</Td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Caveats items={STATS_RING.caveats} />
      </Container>
    </>
  );
}

const KIND_LABEL: Record<ReleaseAsset["kind"], string> = {
  tarball: "Binary archive (.tar.gz)",
  sbom: "SBOM (SPDX JSON)",
  rpm: "RPM package",
  deb: "DEB package",
  apk: "APK package",
  installer: "Install script",
  checksums: "Checksums",
  signature: "Checksum signature (Sigstore)",
};

const uniq = <T,>(xs: (T | null)[]) => [...new Set(xs.filter((x): x is T => x !== null))];

function Download() {
  const [product, setProduct] = useState<string>("all");
  const [os, setOs] = useState<string>("all");
  const [arch, setArch] = useState<string>("all");
  const [libc, setLibc] = useState<string>("all");
  const [kind, setKind] = useState<string>("all");

  const opts = useMemo(
    () => ({
      product: uniq(releaseAssets.map((a) => a.product)),
      os: uniq(releaseAssets.map((a) => a.os)),
      arch: uniq(releaseAssets.map((a) => a.arch)),
      libc: uniq(releaseAssets.map((a) => a.libc)),
      kind: uniq(releaseAssets.map((a) => a.kind)),
    }),
    [],
  );

  const rows = releaseAssets.filter(
    (a) =>
      (product === "all" || a.product === product) &&
      (os === "all" || a.os === os) &&
      (arch === "all" || a.arch === arch) &&
      (libc === "all" || a.libc === libc) &&
      (kind === "all" || a.kind === kind),
  );
  const anyDim = [os, arch, libc].some((v) => v !== "all");

  return (
    <>
      <Container as="section" className="pb-6 pt-20 sm:pt-28">
        <p className="text-sm font-medium uppercase tracking-widest text-brand-green">Download</p>
        <h1 className="mt-4 max-w-3xl text-4xl font-semibold tracking-tight sm:text-5xl">
          Runtime {RELEASE.tag}: every published file
        </h1>
        <p className="mt-6 max-w-2xl text-lg text-white/75">
          This list is the asset list of the latest GitHub release of {" "}
          <a className="text-brand-blue hover:underline" href={RELEASE.url} target="_blank" rel="noopener noreferrer">
            21-ci/runtime {RELEASE.tag}
          </a>
          , published {RELEASE.publishedAt.slice(0, 10)}. File names, sizes and SHA-256 digests come
          from the GitHub API (read {RELEASE.retrieved}). Platform labels are parsed from file names
          only. <b>rt</b> is the node; <b>21ci</b> is the CLI.
        </p>
        <p className="mt-4 text-sm text-white/60">
          Published targets: Linux and macOS on x86_64 and aarch64 (Linux archives in gnu and musl
          builds). No Windows files are published in this release. Verify downloads against
          SHA256SUMS; the release also carries a Sigstore bundle for it.
        </p>
        <div className="mt-8 flex flex-wrap gap-4">
          <Select label="Product" value={product} options={opts.product} onChange={(v) => setProduct(String(v))} />
          <Select label="OS" value={os} options={opts.os} onChange={(v) => setOs(String(v))} />
          <Select label="Architecture" value={arch} options={opts.arch} onChange={(v) => setArch(String(v))} />
          <Select label="libc (Linux archives)" value={libc} options={opts.libc} onChange={(v) => setLibc(String(v))} />
          <Select label="Type" value={kind} options={opts.kind} onChange={(v) => setKind(String(v))} />
        </div>
        {anyDim && (
          <p className="mt-3 text-xs text-white/50">
            OS, architecture and libc filters hide files whose names do not state that value
            (install script, checksums, source SBOM).
          </p>
        )}
      </Container>

      <Container as="section" className="pb-24 pt-4">
        <div className="overflow-x-auto rounded-2xl border border-white/10">
          <table className="w-full text-sm">
            <thead className="bg-white/[0.04]">
              <tr><Th>File</Th><Th>Type</Th><Th>OS / arch</Th><Th>Size</Th><Th>SHA-256</Th></tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {rows.map((a) => (
                <tr key={a.name}>
                  <td className="px-3 py-2">
                    <a className="text-brand-blue hover:underline" href={assetUrl(a.name)}>{a.name}</a>
                  </td>
                  <Td>{KIND_LABEL[a.kind]}</Td>
                  <Td>{[a.os, a.arch, a.libc].filter(Boolean).join(" / ") || "not stated"}</Td>
                  <Td>{fmtSize(a.sizeBytes)} ({nf.format(a.sizeBytes)} B)</Td>
                  <td className="px-3 py-2 font-mono text-xs text-white/60 break-all">{a.sha256}</td>
                </tr>
              ))}
              {rows.length === 0 && (
                <tr><td colSpan={5} className="px-3 py-6 text-center text-white/60">No published file matches these filters.</td></tr>
              )}
            </tbody>
          </table>
        </div>
        <p className="mt-4 text-sm text-white/60">
          Prefer a package manager? The runtime README documents Homebrew, Docker, a curl installer
          and apt.{" "}
          <a className="text-brand-blue hover:underline" href="https://github.com/21-ci/runtime#quickstart" target="_blank" rel="noopener noreferrer">
            Quickstart
          </a>
        </p>
      </Container>
    </>
  );
}

export function EvidencePage() {
  const { pathname } = useLocation();
  const last = pathname.split("/").filter(Boolean).pop();
  return (
    <article className="text-white">
      {last === "download" ? <Download /> : <Benchmarks />}
    </article>
  );
}

export default EvidencePage;
