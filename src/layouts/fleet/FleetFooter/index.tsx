import { APP_NAME, APP_REPO_URL } from "@/constants/app";
import { MBTA_DOCS_URL } from "@/constants/api";

/** Logo GitHub (lucide-react v1 tidak lagi menyediakan ikon merek). */
function GitHubMark() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden className="size-4 shrink-0">
      <path d="M12 .5C5.65.5.5 5.65.5 12a11.5 11.5 0 0 0 7.86 10.92c.58.1.79-.25.79-.56v-2.02c-3.2.7-3.87-1.37-3.87-1.37-.52-1.33-1.28-1.69-1.28-1.69-1.05-.71.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.29 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.8 1.19 1.83 1.19 3.09 0 4.42-2.7 5.39-5.26 5.68.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" />
    </svg>
  );
}

export function FleetFooter() {
  return (
    <footer className="border-t border-border">
      <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-x-6 gap-y-3 px-4 py-6 text-[13px] text-text-2 sm:px-10">
        <p>
          {APP_NAME} · Data dari{" "}
          <a
            href={MBTA_DOCS_URL}
            target="_blank"
            rel="noreferrer"
            className="font-medium text-primary-text underline-offset-2 hover:underline focus-visible:underline focus-visible:outline-none"
          >
            MBTA v3 API
          </a>
        </p>
        <a
          href={APP_REPO_URL}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-2 rounded-control font-medium text-text transition hover:text-primary-text focus-visible:ring-3 focus-visible:ring-primary-ring focus-visible:outline-none"
        >
          <GitHubMark />
          Lihat kode di GitHub
          <span className="sr-only">(membuka tab baru)</span>
        </a>
      </div>
    </footer>
  );
}
