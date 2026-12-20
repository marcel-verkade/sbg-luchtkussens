import { nl } from "@/i18n/nl";

export function SiteFooter() {
  return (
    <footer className="mt-16 border-t bg-white">
      <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-6 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <p className="max-w-2xl">{nl.footer.disclaimer}</p>
        <a href={nl.footer.sourceUrl} target="_blank" rel="noopener noreferrer" className="shrink-0 underline-offset-4 hover:underline">
          {nl.footer.source}
        </a>
      </div>
    </footer>
  );
}
