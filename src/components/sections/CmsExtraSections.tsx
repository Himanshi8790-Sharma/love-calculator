import { CONTAINER_CLASS } from "@/data/content";
import type { CmsPageContent } from "@/lib/cms";

export function CmsExtraSections({
  sections,
}: {
  sections?: CmsPageContent["sections"];
}) {
  if (!sections || sections.length === 0) return null;

  return (
    <section className="py-10 bg-surface-page">
      <div className={`${CONTAINER_CLASS} space-y-6`}>
        {sections.map((section, idx) => (
          <div
            key={`${section.key}-${idx}`}
            className="rounded-3xl border border-border-soft bg-surface-card p-6 shadow-card sm:p-8"
          >
            {section.heading && (
              <h2 className="text-xl font-bold tracking-tight text-ink sm:text-2xl">
                {section.heading}
              </h2>
            )}
            {section.body && (
              <p className="mt-3 whitespace-pre-line text-sm leading-7 text-ink-muted sm:text-base">
                {section.body}
              </p>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}
