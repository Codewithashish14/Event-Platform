import { getInitials, getVideoEmbedUrl, imageUrl } from "../utils/formatters";
import SectionShell from "./SectionShell";
import Icon from "./Icon";

// Shows ONE section of the landing page. Returns nothing when the section has no content yet.
const SectionView = ({ section, event, template, index }) => {
    const { type, title, content } = section;
    const items = content.items || [];

    let body = null;

    if (type === "about") {
        const highlights = (content.highlights || []).filter(Boolean);
        if (content.text || highlights.length > 0) {
            body = (
                <div className="grid gap-8 lg:grid-cols-[3fr_2fr]">
                    <p className="whitespace-pre-line leading-relaxed text-lg opacity-90">{content.text}</p>
                    {highlights.length > 0 && (
                        <ul className="space-y-3">
                            {highlights.map((highlight, index) => (
                                <li key={index} className="flex items-start gap-3">
                                    <span className="mt-0.5 w-6 h-6 shrink-0 rounded-full flex items-center justify-center text-white bg-[var(--primary)]">
                                        <Icon name="check" className="w-3.5 h-3.5" />
                                    </span>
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
            <ol className="relative border-l-2 border-[var(--border)] ml-2 space-y-8">
                {items.map((item, index) => (
                    <li key={index} className="pl-7 relative">
                        <span className="absolute -left-[9px] top-1 w-4 h-4 rounded-full bg-[var(--primary)] ring-4 ring-[var(--bg)]"></span>
                        <p className="text-sm font-semibold text-[var(--primary)]">{item.time}</p>
                        <p className="font-bold text-lg">{item.title}</p>
                        {item.description && <p className="opacity-80">{item.description}</p>}
                    </li>
                ))}
            </ol>
        );
    }

    if (type === "speakers" && items.length > 0) {
        body = (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {items.map((speaker, index) => (
                    <div key={index} className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-6 text-center hover:shadow-md transition-shadow">
                        {speaker.imageUrl ? (
                            <img src={imageUrl(speaker.imageUrl)} alt={speaker.name} className="w-24 h-24 rounded-full object-cover mx-auto mb-4" />
                        ) : (
                            <div className="w-24 h-24 rounded-full mx-auto mb-4 flex items-center justify-center text-2xl font-bold bg-[var(--tint)] text-[var(--primary)]">
                                {getInitials(speaker.name)}
                            </div>
                        )}
                        <p className="font-bold text-lg">{speaker.name}</p>
                        <p className="text-sm font-medium text-[var(--primary)]">{speaker.role}</p>
                        {speaker.bio && <p className="text-sm mt-2 opacity-80">{speaker.bio}</p>}
                    </div>
                ))}
            </div>
        );
    }

    if (type === "sponsors" && items.length > 0) {
        body = (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
                {items.map((sponsor, index) => {
                    const logo = sponsor.imageUrl ? (
                        <img src={imageUrl(sponsor.imageUrl)} alt={sponsor.name} className="max-h-12 object-contain" />
                    ) : (
                        <span className="font-semibold text-center">{sponsor.name}</span>
                    );
                    const tileClass = "h-24 flex items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--card)] p-4";

                    return sponsor.link ? (
                        <a key={index} href={sponsor.link} target="_blank" rel="noopener noreferrer" className={`${tileClass} hover:shadow-md transition-shadow`}>
                            {logo}
                        </a>
                    ) : (
                        <div key={index} className={tileClass}>
                            {logo}
                        </div>
                    );
                })}
            </div>
        );
    }

    if (type === "venue") {
        const isOnline = event.mode === "online";
        body = (
            <div className="flex gap-4 items-start">
                <span className="w-12 h-12 shrink-0 rounded-xl flex items-center justify-center bg-[var(--tint)] text-[var(--primary)]">
                    <Icon name={isOnline ? "globe" : "pin"} className="w-6 h-6" />
                </span>
                <div>
                    <p className="text-xs uppercase tracking-wider font-semibold text-[var(--primary)]">{isOnline ? "Online event" : "In person"}</p>
                    <p className="text-lg font-bold">{event.venue}</p>
                    {content.text && <p className="mt-2 whitespace-pre-line opacity-80">{content.text}</p>}
                    {!isOnline && (
                        <a
                            href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(event.venue)}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-block mt-3 text-sm font-medium underline text-[var(--primary)]"
                        >
                            Open in Google Maps
                        </a>
                    )}
                </div>
            </div>
        );
    }

    if (type === "faqs" && items.length > 0) {
        body = (
            <div className="divide-y divide-[var(--border)] border-y border-[var(--border)]">
                {items.map((item, index) => (
                    <details key={index} className="group py-4">
                        <summary className="flex items-center justify-between gap-4 font-semibold cursor-pointer list-none">
                            {item.question}
                            <span className="group-open:rotate-180 transition-transform text-[var(--primary)]">
                                <Icon name="chevron" />
                            </span>
                        </summary>
                        <p className="mt-3 whitespace-pre-line opacity-80">{item.answer}</p>
                    </details>
                ))}
            </div>
        );
    }

    if (type === "contact" && (content.text || content.email || content.phone)) {
        body = (
            <div>
                {content.text && <p className="mb-4 opacity-90">{content.text}</p>}
                <div className="grid gap-4 sm:grid-cols-2">
                    {content.email && (
                        <a href={`mailto:${content.email}`} className="flex items-center gap-3 rounded-xl border border-[var(--border)] bg-[var(--card)] p-4 hover:shadow-md transition-shadow">
                            <span className="w-10 h-10 rounded-lg flex items-center justify-center bg-[var(--tint)] text-[var(--primary)]">
                                <Icon name="mail" />
                            </span>
                            {content.email}
                        </a>
                    )}
                    {content.phone && (
                        <a href={`tel:${content.phone}`} className="flex items-center gap-3 rounded-xl border border-[var(--border)] bg-[var(--card)] p-4 hover:shadow-md transition-shadow">
                            <span className="w-10 h-10 rounded-lg flex items-center justify-center bg-[var(--tint)] text-[var(--primary)]">
                                <Icon name="phone" />
                            </span>
                            {content.phone}
                        </a>
                    )}
                </div>
            </div>
        );
    }

    if (type === "gallery" && event.images?.length > 0) {
        body = (
            <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
                {event.images.map((url, index) => (
                    <a key={url} href={imageUrl(url)} target="_blank" rel="noreferrer">
                        <img src={imageUrl(url)} alt={`Event photo ${index + 1}`} loading="lazy" className="w-full aspect-[4/3] object-cover rounded-xl hover:opacity-90 transition-opacity" />
                    </a>
                ))}
            </div>
        );
    }

    if (type === "video" && event.videoUrl) {
        const embedUrl = getVideoEmbedUrl(event.videoUrl);
        body = embedUrl ? (
            <div className="aspect-video rounded-2xl overflow-hidden shadow-md">
                <iframe src={embedUrl} title="Event promo video" className="w-full h-full" allowFullScreen loading="lazy"></iframe>
            </div>
        ) : (
            <a href={event.videoUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 px-5 py-3 rounded-lg text-white font-medium bg-[var(--primary)]">
                <Icon name="play" className="w-4 h-4" /> Watch the video
            </a>
        );
    }

    if (!body) return null;

    return (
        <SectionShell template={template} index={index} id={`section-${type}`} title={title}>
            {body}
        </SectionShell>
    );
};

export default SectionView;
