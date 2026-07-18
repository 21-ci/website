import ReactMarkdown from "react-markdown";
import { Logo } from "../components/ui/Logo";
import tosMarkdown from "../content/tos.md?raw";

export function TermsOfService() {
  return (
    <>
      {/* Print styles — hidden chrome, clean typography */}
      <style>{`
        @media print {
          .no-print { display: none !important; }
          body { background: white; }
          .tos-body { max-width: 100% !important; padding: 0 !important; }
          h1, h2 { break-after: avoid; }
          p, li { orphans: 3; widows: 3; }
        }
      `}</style>

      <div className="min-h-screen bg-white text-gray-900">
        {/* Header */}
        <header className="no-print sticky top-0 z-10 border-b border-gray-200 bg-white/95 backdrop-blur-sm px-6 py-4">
          <div className="mx-auto flex max-w-4xl items-center justify-between">
            <a href="/"><Logo className="h-7 w-auto" /></a>
            <div className="flex items-center gap-3">
              <span className="text-sm text-gray-500">Terms of Service</span>
              <button
                onClick={() => window.print()}
                className="flex items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3.5 py-1.5 text-sm font-medium text-gray-700 shadow-sm transition hover:bg-gray-50 hover:border-gray-300"
              >
                <svg className="size-4" viewBox="0 0 16 16" fill="none" aria-hidden>
                  <path d="M4 6V2h8v4M4 11H2V6h12v5h-2M4 9h8v5H4V9z" stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round"/>
                </svg>
                Save as PDF
              </button>
            </div>
          </div>
        </header>

        {/* Document */}
        <main className="tos-body mx-auto max-w-4xl px-6 py-12 sm:py-16">
          <ReactMarkdown
            components={{
              h1: ({ children }) => (
                <h1 className="mb-2 text-3xl font-bold text-gray-900 sm:text-4xl">{children}</h1>
              ),
              h2: ({ children }) => (
                <h2 className="mb-3 mt-10 text-lg font-semibold text-gray-900 border-b border-gray-100 pb-2">{children}</h2>
              ),
              p: ({ children }) => (
                <p className="mb-3 text-sm leading-relaxed text-gray-700">{children}</p>
              ),
              ul: ({ children }) => (
                <ul className="mb-3 ml-4 space-y-1.5 list-disc text-sm text-gray-700">{children}</ul>
              ),
              li: ({ children }) => <li className="leading-relaxed pl-1">{children}</li>,
              strong: ({ children }) => <strong className="font-semibold text-gray-900">{children}</strong>,
              a: ({ href, children }) => (
                <a href={href} className="text-blue-600 hover:underline">{children}</a>
              ),
              hr: () => <hr className="my-6 border-gray-200" />,
              em: ({ children }) => <em className="text-gray-500 not-italic text-xs">{children}</em>,
              blockquote: ({ children }) => (
                <blockquote className="rounded-lg bg-gray-50 border-l-4 border-gray-200 px-5 py-4 my-4 text-sm text-gray-600">
                  {children}
                </blockquote>
              ),
            }}
          >
            {tosMarkdown}
          </ReactMarkdown>
        </main>
      </div>
    </>
  );
}
