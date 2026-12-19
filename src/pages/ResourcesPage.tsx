import { Link, useLocation } from "react-router-dom";
import { Container } from "../components/ui/Container";
import {
  RUNTIME_REPO_URL,
  designNotesUrl,
  posts,
  resourcePages,
  type ResourcePage,
  type Section,
} from "../content/resources";

const LANGS = new Set(["en", "ru", "uz", "kz", "de"]);

/** Strips an optional language prefix: "/ru/blog/x" -> ["blog", "x"]. */
export function resourceSegments(pathname: string): string[] {
  const parts = pathname.split("/").filter(Boolean);
  if (parts.length && LANGS.has(parts[0]!)) parts.shift();
  return parts;
}

const A = "text-brand-blue hover:underline";

function Head({ eyebrow, title, lead }: { eyebrow: string; title: string; lead: string }) {
  return (
    <>
      <p className="text-sm font-medium uppercase tracking-widest text-brand-green">{eyebrow}</p>
      <h1 className="mt-4 max-w-3xl text-4xl font-semibold tracking-tight sm:text-5xl">{title}</h1>
      <p className="mt-6 max-w-2xl text-lg text-white/75">{lead}</p>
    </>
  );
}

function SectionView({ s }: { s: Section }) {
  return (
    <section className="rounded-2xl border border-white/10 p-6">
      <h2 className="text-xl font-semibold tracking-tight">{s.title}</h2>
      {s.body.map((p) => (
        <p key={p} className="mt-3 text-sm text-white/75">{p}</p>
      ))}
      {s.source && (
        <p className="mt-3 text-xs text-white/50">
          Source:{" "}
          {s.source.href ? (
            <a className={A} href={s.source.href} target="_blank" rel="noopener noreferrer">{s.source.label}</a>
          ) : (
            s.source.label
          )}
        </p>
      )}
    </section>
  );
}

function Page({ page }: { page: ResourcePage }) {
  return (
    <Container as="section" className="pb-20 pt-20 sm:pt-28">
      <Head eyebrow={page.eyebrow} title={page.title} lead={page.lead} />
      <div className="mt-10 grid gap-4 md:grid-cols-2">
        {page.sections.map((s) => <SectionView key={s.title} s={s} />)}
      </div>
      {page.slug === "legal" && (
        <p className="mt-6 text-sm"><a className={A} href="/legal/tos">Read the Terms of Service</a></p>
      )}
    </Container>
  );
}

function Blog({ slug }: { slug?: string }) {
  const post = slug ? posts.find((p) => p.slug === slug) : undefined;
  if (slug && !post) return <Missing />;
  if (post) {
    return (
      <Container as="article" className="pb-20 pt-20 sm:pt-28">
        <Head eyebrow={`Design note, ${post.date}`} title={post.title} lead={post.summary} />
        <ul className="mt-8 max-w-3xl list-disc space-y-3 pl-5 text-white/75">
          {post.points.map((t) => <li key={t}>{t}</li>)}
        </ul>
        <p className="mt-8 text-sm text-white/60">
          This is a summary. The full note is <code>{post.path}</code> in{" "}
          <a className={A} href={RUNTIME_REPO_URL} target="_blank" rel="noopener noreferrer">21-ci/runtime</a>
          ; whether that path is public on the default branch has not been checked.
        </p>
        <p className="mt-4 text-sm"><Link className={A} to="/blog">All notes</Link></p>
      </Container>
    );
  }
  return (
    <Container as="section" className="pb-20 pt-20 sm:pt-28">
      <Head
        eyebrow="Blog"
        title="Engineering notes"
        lead="Summaries of design documents from the runtime repository. They are written by the engineers for the engineers, not announcements, and there are no customer case studies."
      />
      <ul className="mt-10 grid gap-4 md:grid-cols-2">
        {posts.map((p) => (
          <li key={p.slug} className="rounded-2xl border border-white/10 p-6">
            <p className="text-xs text-white/50">{p.date}</p>
            <h2 className="mt-1 text-lg font-semibold">
              <Link className={A} to={`/blog/${p.slug}`}>{p.title}</Link>
            </h2>
            <p className="mt-2 text-sm text-white/70">{p.summary}</p>
          </li>
        ))}
      </ul>
      <p className="mt-6 text-sm text-white/60">
        Design notes folder:{" "}
        <a className={A} href={designNotesUrl} target="_blank" rel="noopener noreferrer">docs/design</a>
      </p>
    </Container>
  );
}

function Missing() {
  return (
    <Container className="py-40 text-center">
      <p className="font-mono text-sm text-brand-blue">404</p>
      <h1 className="mt-3 text-3xl font-bold">Page not found</h1>
      <p className="mt-4"><Link className={A} to="/blog">Back to the blog</Link></p>
    </Container>
  );
}

/** Serves /about, /contact, /legal, /status, /roadmap, /changelog and /blog[/:slug], with or without a language prefix. */
export default function ResourcesPage() {
  const [section, slug] = resourceSegments(useLocation().pathname);
  if (section === "blog") return <Blog slug={slug} />;
  const page = resourcePages.find((p) => p.slug === section);
  return page ? <Page page={page} /> : <Missing />;
}
