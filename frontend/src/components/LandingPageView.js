import { formatDate, formatTime, imageUrl } from "../utils/formatters";
import SectionView from "./SectionView";
import RegistrationForm from "./RegistrationForm";
import Countdown from "./Countdown";
import Icon from "./Icon";
import { sectionHasContent } from "../utils/sectionContent";

// The event's landing page. Used for the public page AND for the organizer's preview.
// There are 3 templates (classic, modern, minimal). They share the sections and the form,
// only the header and the section boxes look different.
const LandingPageView = ({ event, isPreview = false }) => {
    const page = event.landingPage;
    const { theme } = page;
    const template = page.template || "classic";
    const banner = page.bannerUrl || event.bannerUrl;
    const heading = page.heading || event.name;
    const visibleSections = page.sections.filter((section) => sectionHasContent(section, event));

    // Colors are saved as CSS variables, so every part of the page can use them
    const themeStyle = {
        "--primary": theme.primaryColor,
        "--primary-dark": `color-mix(in srgb, ${theme.primaryColor} 60%, black)`,
        "--bg": theme.backgroundColor,
        "--text": theme.textColor,
        "--tint": `color-mix(in srgb, ${theme.primaryColor} 8%, ${theme.backgroundColor})`,
        "--card": `color-mix(in srgb, ${theme.backgroundColor} 85%, white)`,
        "--border": `color-mix(in srgb, ${theme.textColor} 14%, ${theme.backgroundColor})`,
        backgroundColor: template === "modern" ? "var(--tint)" : theme.backgroundColor,
        color: theme.textColor,
        fontFamily: theme.fontFamily,
    };

    const facts = [
        { icon: "calendar", label: "Date", value: formatDate(event.date) },
        { icon: "clock", label: "Time", value: `${formatTime(event.startTime)} - ${formatTime(event.endTime)}` },
        { icon: event.mode === "online" ? "globe" : "pin", label: event.mode === "online" ? "Online" : "Venue", value: event.venue },
        ...(event.registration.isOpen ? [{ icon: "users", label: "Seats left", value: event.registration.seatsRemaining, text: `${event.registration.seatsRemaining} seats left` }] : []),
    ];

    const heroGradient = "linear-gradient(135deg, var(--primary), var(--primary-dark))";
    const ctaClass = "inline-flex items-center justify-center px-7 py-3 rounded-xl font-semibold shadow-lg hover:-translate-y-0.5 transition-transform";

    return (
        <div style={themeStyle} className="min-h-screen scroll-smooth">
            {/* Top bar that stays visible while scrolling */}
            <nav className="sticky top-0 z-30 backdrop-blur border-b border-[var(--border)]" style={{ backgroundColor: "color-mix(in srgb, var(--bg) 88%, transparent)" }}>
                <div className="max-w-6xl mx-auto flex items-center justify-between gap-4 px-4 h-14">
                    <a href="#top" className="flex items-center gap-2 font-bold truncate">
                        {event.logoUrl && <img src={imageUrl(event.logoUrl)} alt="" className="w-7 h-7 rounded object-cover" />}
                        <span className="truncate">{event.name}</span>
                    </a>
                    <div className="hidden md:flex items-center gap-6 text-sm">
                        {visibleSections.slice(0, 5).map((section) => (
                            <a key={section.type} href={`#section-${section.type}`} className="opacity-80 hover:opacity-100">
                                {section.title}
                            </a>
                        ))}
                    </div>
                    <a href="#register" className="px-4 py-1.5 rounded-lg text-sm font-semibold text-white bg-[var(--primary)]">
                        Register
                    </a>
                </div>
            </nav>

            {/* ---------- Header (hero) ---------- */}
            {template === "classic" && (
                <header id="top" className="relative text-white overflow-hidden" style={{ background: heroGradient }}>
                    {banner && <img src={imageUrl(banner)} alt="Event banner" className="absolute inset-0 w-full h-full object-cover" />}
                    {banner && <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/50 to-black/30"></div>}

                    <div className="relative max-w-5xl mx-auto px-4 py-16 sm:py-24 text-center flex flex-col items-center">
                        <span className="px-3 py-1 rounded-full text-xs uppercase tracking-widest bg-white/15 border border-white/25">{event.category}</span>
                        {event.logoUrl && <img src={imageUrl(event.logoUrl)} alt="Event logo" className="w-16 h-16 rounded-xl object-cover mt-5 bg-white" />}
                        <h1 className="text-4xl sm:text-6xl font-extrabold mt-5 leading-tight drop-shadow">{heading}</h1>
                        {page.tagline && <p className="mt-4 text-lg sm:text-xl opacity-90 max-w-2xl">{page.tagline}</p>}

                        <div className="flex flex-wrap justify-center gap-3 mt-8">
                            {facts.map((fact) => (
                                <span key={fact.label} className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm bg-white/15 border border-white/25 backdrop-blur">
                                    <Icon name={fact.icon} className="w-4 h-4" /> {fact.text || fact.value}
                                </span>
                            ))}
                        </div>

                        <Countdown date={event.date} startTime={event.startTime} className="mt-8" />

                        <a href="#register" className={`${ctaClass} mt-8 bg-white`} style={{ color: theme.primaryColor }}>
                            Register now
                        </a>
                    </div>
                </header>
            )}

            {template === "modern" && (
                <header id="top" className="max-w-6xl mx-auto px-4 py-12 sm:py-16 grid gap-10 md:grid-cols-2 items-center">
                    <div>
                        <span className="px-3 py-1 rounded-full text-xs uppercase tracking-widest font-semibold bg-[var(--card)] border border-[var(--border)] text-[var(--primary)]">
                            {event.category}
                        </span>
                        <h1 className="text-4xl sm:text-5xl font-extrabold mt-5 leading-tight">{heading}</h1>
                        {page.tagline && <p className="mt-4 text-lg opacity-80">{page.tagline}</p>}

                        <div className="grid grid-cols-2 gap-3 mt-8">
                            {facts.map((fact) => (
                                <div key={fact.label} className="flex items-center gap-3 rounded-xl p-3 bg-[var(--card)] border border-[var(--border)]">
                                    <span className="w-9 h-9 shrink-0 rounded-lg flex items-center justify-center bg-[var(--tint)] text-[var(--primary)]">
                                        <Icon name={fact.icon} className="w-4 h-4" />
                                    </span>
                                    <span className="min-w-0">
                                        <span className="block text-[11px] uppercase tracking-wider opacity-60">{fact.label}</span>
                                        <span className="block text-sm font-semibold break-words">{fact.value}</span>
                                    </span>
                                </div>
                            ))}
                        </div>

                        <Countdown date={event.date} startTime={event.startTime} tone="dark" className="mt-6" />

                        <a href="#register" className={`${ctaClass} mt-8 text-white bg-[var(--primary)]`}>
                            Register now
                        </a>
                    </div>

                    <div className="relative">
                        {banner ? (
                            <img src={imageUrl(banner)} alt="Event banner" className="w-full aspect-[4/3] object-cover rounded-3xl shadow-2xl" />
                        ) : (
                            <div className="w-full aspect-[4/3] rounded-3xl shadow-2xl flex items-center justify-center text-white" style={{ background: heroGradient }}>
                                {event.logoUrl ? (
                                    <img src={imageUrl(event.logoUrl)} alt="Event logo" className="w-28 h-28 rounded-2xl object-cover bg-white" />
                                ) : (
                                    <Icon name="ticket" className="w-24 h-24 opacity-80" />
                                )}
                            </div>
                        )}
                    </div>
                </header>
            )}

            {template === "minimal" && (
                <header id="top" className="px-4 pt-14 pb-10">
                    <div className="max-w-3xl mx-auto">
                    <p className="text-sm uppercase tracking-widest font-semibold text-[var(--primary)]">{event.category}</p>
                    <h1 className="text-4xl sm:text-6xl font-extrabold mt-3 leading-tight">{heading}</h1>
                    {page.tagline && <p className="mt-4 text-xl opacity-75">{page.tagline}</p>}

                    <ul className="mt-8 space-y-2 border-l-4 border-[var(--primary)] pl-4">
                        {facts.map((fact) => (
                            <li key={fact.label} className="flex items-center gap-3">
                                <Icon name={fact.icon} className="w-4 h-4 text-[var(--primary)]" />
                                <span className="font-medium">{fact.text || fact.value}</span>
                            </li>
                        ))}
                    </ul>

                    <Countdown date={event.date} startTime={event.startTime} tone="dark" className="mt-8" />

                    <a href="#register" className={`${ctaClass} mt-8 text-white bg-[var(--primary)]`}>
                        Register now
                    </a>

                    {banner && <img src={imageUrl(banner)} alt="Event banner" className="w-full h-64 sm:h-80 object-cover rounded-lg mt-10" />}
                    </div>
                </header>
            )}

            {visibleSections.map((section, index) => (
                <SectionView key={section.type} section={section} event={event} template={template} index={index} />
            ))}

            <RegistrationForm event={event} template={template} index={visibleSections.length} isPreview={isPreview} />

            <footer className="bg-gray-900 text-gray-300 px-4 py-10 mt-10">
                <div className="max-w-5xl mx-auto flex flex-wrap items-center justify-between gap-4 text-sm">
                    <div>
                        <p className="text-white font-semibold text-base">{event.name}</p>
                        <p>Organized by {event.organizerName}</p>
                    </div>
                    <div className="text-right">
                        {event.contactEmail && <p>{event.contactEmail}</p>}
                        {event.contactPhone && <p>{event.contactPhone}</p>}
                        <p className="text-gray-500 mt-2">Powered by EventPlatform</p>
                    </div>
                </div>
            </footer>
        </div>
    );
};

export default LandingPageView;
