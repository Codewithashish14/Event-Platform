// The outer box of one landing page section. Each template wraps sections differently.
// index is used by the "classic" template to give every second section a tinted background.
const SectionShell = ({ template, index = 0, id, title, children }) => {
    const heading = (
        <h2 className="text-2xl sm:text-3xl font-bold mb-6 flex items-center gap-3">
            {template !== "minimal" && <span className="w-1.5 h-7 rounded-full bg-[var(--primary)]"></span>}
            {title}
        </h2>
    );

    if (template === "modern") {
        return (
            <section id={id} className="px-4 py-4 scroll-mt-16">
                <div className="max-w-5xl mx-auto bg-[var(--card)] border border-[var(--border)] rounded-2xl shadow-sm p-6 sm:p-10">
                    {heading}
                    {children}
                </div>
            </section>
        );
    }

    if (template === "minimal") {
        return (
            <section id={id} className="px-4 py-10 border-t border-[var(--border)] scroll-mt-16">
                <div className="max-w-3xl mx-auto">
                    {heading}
                    {children}
                </div>
            </section>
        );
    }

    return (
        <section id={id} className={`px-4 py-12 sm:py-16 scroll-mt-16 ${index % 2 === 1 ? "bg-[var(--tint)]" : ""}`}>
            <div className="max-w-5xl mx-auto">
                {heading}
                {children}
            </div>
        </section>
    );
};

export default SectionShell;
