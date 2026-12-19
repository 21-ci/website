import { useLocation } from "react-router-dom";
import { ButtonLink } from "../components/ui/Button";
import { Container } from "../components/ui/Container";
import { solutionPages } from "../content/solutionPages";
import { technicalPages, type PageCta, type PageEntry } from "../content/technicalPages";

const entries: Record<string, PageEntry> = Object.fromEntries(
  [...technicalPages, ...solutionPages].map((e) => [e.slug, e]),
);

export const productSlugs = Object.keys(entries);

export function slugFromPath(pathname: string): string {
  const parts = pathname.split("/").filter(Boolean);
  return parts[parts.length - 1] ?? "";
}

function Cta({ cta }: { cta: PageCta }) {
  return (
    <ButtonLink
      href={cta.href}
      variant={cta.variant === "outline" ? "outline" : "primary"}
      size="lg"
      {...(cta.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
    >
      {cta.label}
    </ButtonLink>
  );
}

function isExternal(href: string) {
  return /^https?:\/\//.test(href);
}

export function ProductPage({ slug }: { slug?: string } = {}) {
  const { pathname } = useLocation();
  const entry = entries[slug ?? slugFromPath(pathname)];

  if (!entry) {
    return (
      <Container as="section" className="py-24 text-white">
        <h1 className="text-3xl font-semibold tracking-tight">Page not found</h1>
        <p className="mt-4 text-white/70">This product page does not exist.</p>
        <div className="mt-8">
          <ButtonLink href="/" variant="outline">
            Back to home
          </ButtonLink>
        </div>
      </Container>
    );
  }

  return (
    <article className="text-white">
      <Container as="section" className="pb-12 pt-20 sm:pt-28">
        <p className="text-sm font-medium uppercase tracking-widest text-brand-green">
          {entry.eyebrow}
        </p>
        <h1 className="mt-4 max-w-3xl text-4xl font-semibold tracking-tight sm:text-5xl">
          {entry.title}
        </h1>
        <p className="mt-6 max-w-2xl text-lg text-white/75">{entry.summary}</p>
        <div className="mt-8 flex flex-wrap gap-3">
          {entry.ctas.map((c) => (
            <Cta key={c.label} cta={c} />
          ))}
        </div>
      </Container>

      <Container as="section" id="overview" className="py-10">
        <h2 className="text-2xl font-semibold tracking-tight">Overview</h2>
        <div className="mt-4 max-w-3xl space-y-4 text-white/75">
          {entry.overview.map((p) => (
            <p key={p}>{p}</p>
          ))}
        </div>
      </Container>

      {entry.slug === "console" && (
        <Container as="section" id="screenshot" className="py-10">
          <figure className="max-w-5xl">
            <img
              src="/console-overview.png"
              alt="21cloud console overview page in light theme showing the runtime summary"
              loading="lazy"
              className="w-full rounded-2xl border border-white/10"
            />
            <figcaption className="mt-3 text-sm text-white/60">
              The 21cloud console overview, captured from the running console.
            </figcaption>
          </figure>
        </Container>
      )}

      {entry.flow && (
        <Container as="section" id="flow" className="py-10">
          <h2 className="text-2xl font-semibold tracking-tight">{entry.flow.title}</h2>
          <ol className="mt-6 max-w-3xl list-decimal space-y-3 pl-5 text-white/75 marker:text-brand-green">
            {entry.flow.steps.map((st) => (
              <li key={st}>{st}</li>
            ))}
          </ol>
        </Container>
      )}

      <Container as="section" id="modules" className="py-10">
        <h2 className="text-2xl font-semibold tracking-tight">What is in it</h2>
        <ul className="mt-6 grid gap-4 sm:grid-cols-2">
          {entry.modules.map((m) => (
            <li key={m.title} className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
              <h3 className="font-medium">{m.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-white/70">
                {m.body}
                {m.sources?.map((i) => {
                  const s = entry.sources[i];
                  return s ? (
                    <sup key={i} className="ml-0.5">
                      <a
                        href={s.href}
                        title={s.label}
                        aria-label={`Source: ${s.label}`}
                        className="text-brand-blue hover:underline"
                        {...(isExternal(s.href)
                          ? { target: "_blank", rel: "noopener noreferrer" }
                          : {})}
                      >
                        [{i + 1}]
                      </a>
                    </sup>
                  ) : null;
                })}
              </p>
            </li>
          ))}
        </ul>
      </Container>

      {entry.limits && entry.limits.length > 0 && (
        <Container as="section" id="limits" className="py-10">
          <h2 className="text-2xl font-semibold tracking-tight">Limits today</h2>
          <ul className="mt-4 max-w-3xl list-disc space-y-2 pl-5 text-white/75">
            {entry.limits.map((l) => (
              <li key={l}>{l}</li>
            ))}
          </ul>
        </Container>
      )}

      {entry.choose && (
        <Container as="section" id="choose" className="py-10">
          <h2 className="text-2xl font-semibold tracking-tight">{entry.choose.title}</h2>
          <ul className="mt-4 max-w-3xl list-disc space-y-2 pl-5 text-white/75">
            {entry.choose.items.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>
        </Container>
      )}

      <Container as="section" id="sources" className="py-10">
        <h2 className="text-2xl font-semibold tracking-tight">Sources</h2>
        <ol className="mt-4 space-y-1 text-sm text-white/70">
          {entry.sources.map((s, i) => (
            <li key={s.href + i}>
              [{i + 1}]{" "}
              <a
                href={s.href}
                className="text-brand-blue hover:underline"
                {...(isExternal(s.href) ? { target: "_blank", rel: "noopener noreferrer" } : {})}
              >
                {s.label}
              </a>
            </li>
          ))}
        </ol>
      </Container>

      <Container as="section" className="pb-24 pt-10">
        <div className="flex flex-wrap gap-3">
          {entry.ctas.map((c) => (
            <Cta key={c.label} cta={c} />
          ))}
        </div>
      </Container>
    </article>
  );
}

export default ProductPage;
