export type LegalSection = { title: string; body: string }

export function LegalSections({ sections }: { sections: LegalSection[] }) {
  return <div className="space-y-10">
    {sections.map((section, index) => <section key={section.title} className={index ? 'border-t border-white/[0.08] pt-8' : ''}>
      <h2 className="text-xl font-bold tracking-tight text-white md:text-2xl">{index + 1}. {section.title}</h2>
      <p className="mt-3 whitespace-pre-line break-words text-sm leading-7 text-white/70 md:text-base">{section.body}</p>
    </section>)}
  </div>
}
