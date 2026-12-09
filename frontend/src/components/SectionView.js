import { imageUrl } from "../utils/formatters";

// Shows ONE section of the landing page. Returns nothing when the section has no content yet.
const SectionView = ({ section, event, theme }) => {
    const { type, title, content } = section;
    const items = content.items || [];

    let body = null;

    if (type === "about") {
        const highlights = (content.highlights || []).filter(Boolean);
        if (content.text || highlights.length > 0) {
            body = (
                <div>
                    <p className="whitespace-pre-line">{content.text}</p>
                    {highlights.length > 0 && (
                        <ul className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-2">
                            {highlights.map((highlight, index) => (
                                <li key={index} className="flex gap-2">
                                    <span style={{ color: theme.primaryColor }}>&#10003;</span>
                                    {highlight}
                                </li>
                            ))}
                        </ul>
                    )}
                </div>
            );
        }
    }

    if (type === "schedule" && items.length > 0) {
        body = (
            <ul>
                {items.map((item, index) => (
                    <li key={index} className="flex gap-4 py-3 border-b border-gray-200">
                        <span className="w-28 shrink-0 font-bold" style={{ color: theme.primaryColor }}>
                            {item.time}
                        </span>
                        <div>
                            <p className="font-medium">{item.title}</p>
                            <p className="text-sm opacity-80">{item.description}</p>
                        </div>
                    </li>
                ))}
            </ul>
        );
    }

    if (type === "speakers" && items.length > 0) {
        body = (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
                {items.map((speaker, index) => (
                    <div key={index} className="text-center">
                        {speaker.imageUrl && (
                            <img src={imageUrl(speaker.imageUrl)} alt={speaker.name} className="w-24 h-24 rounded-full object-cover mx-auto mb-2" />
                        )}
                        <p className="font-bold">{speaker.name}</p>
                        <p className="text-sm opacity-80">{speaker.role}</p>
                        <p className="text-sm mt-1">{speaker.bio}</p>
                    </div>
                ))}
            </div>
        );
    }

    if (type === "sponsors" && items.length > 0) {
        body = (
            <div className="flex flex-wrap gap-6 items-center">
                {items.map((sponsor, index) => {
                    const logo = sponsor.imageUrl ? (
                        <img src={imageUrl(sponsor.imageUrl)} alt={sponsor.name} className="h-14 object-contain" />
                    ) : (
                        <span className="font-medium">{sponsor.name}</span>
                    );

                    return sponsor.link ? (
                        <a key={index} href={sponsor.link} target="_blank" rel="noopener noreferrer">
                            {logo}
                        </a>
                    ) : (
                        <div key={index}>{logo}</div>
                    );
                })}
            </div>
        );
    }

    if (type === "venue") {
        body = (
            <div>
                <p className="font-medium">
                    {event.mode === "online" ? "Online event: " : ""}
                    {event.venue}
                </p>
                {content.text && <p className="mt-2 whitespace-pre-line">{content.text}</p>}
            </div>
        );
    }

    if (type === "faqs" && items.length > 0) {
        body = (
            <div>
                {items.map((item, index) => (
                    <details key={index} className="border-b border-gray-200 py-3">
                        <summary className="font-medium cursor-pointer">{item.question}</summary>
                        <p className="mt-2 text-sm whitespace-pre-line">{item.answer}</p>
                    </details>
                ))}
            </div>
        );
    }

    if (type === "contact" && (content.text || content.email || content.phone)) {
        body = (
            <div>
                {content.text && <p className="mb-2">{content.text}</p>}
                {content.email && (
                    <p>
                        Email: <a href={`mailto:${content.email}`} className="underline">{content.email}</a>
                    </p>
                )}
                {content.phone && (
                    <p>
                        Phone: <a href={`tel:${content.phone}`} className="underline">{content.phone}</a>
                    </p>
                )}
            </div>
        );
    }

    if (!body) return null;

    return (
        <section className="max-w-4xl mx-auto px-4 py-8">
            <h2 className="text-2xl font-bold mb-4" style={{ color: theme.primaryColor }}>
                {title}
            </h2>
            {body}
        </section>
    );
};

export default SectionView;
