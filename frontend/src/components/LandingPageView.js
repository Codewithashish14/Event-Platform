import { formatDate, formatTime, imageUrl } from "../utils/formatters";
import SectionView from "./SectionView";
import RegistrationForm from "./RegistrationForm";

// The event's landing page. Used for the public page AND for the organizer's preview.
const LandingPageView = ({ event, isPreview = false }) => {
    const page = event.landingPage;
    const { theme } = page;
    const banner = page.bannerUrl || event.bannerUrl;

    return (
        <div style={{ backgroundColor: theme.backgroundColor, color: theme.textColor, fontFamily: theme.fontFamily }} className="min-h-screen">
            {/* Top part with banner, title and key facts */}
            <header className="relative text-white" style={{ backgroundColor: theme.primaryColor }}>
                {banner && <img src={imageUrl(banner)} alt="Event banner" className="w-full h-56 sm:h-72 object-cover opacity-60" />}

                <div className={`${banner ? "absolute inset-0" : ""} flex flex-col items-center justify-center text-center p-6`}>
                    {event.logoUrl && <img src={imageUrl(event.logoUrl)} alt="Event logo" className="w-16 h-16 rounded-lg object-cover mb-3 bg-white" />}
                    <h1 className="text-3xl sm:text-5xl font-bold drop-shadow">{page.heading || event.name}</h1>
                    {page.tagline && <p className="mt-2 text-lg drop-shadow">{page.tagline}</p>}

                    <p className="mt-3 text-sm sm:text-base drop-shadow">
                        {formatDate(event.date)}, {formatTime(event.startTime)} - {formatTime(event.endTime)}
                        {" | "}
                        {event.mode === "online" ? "Online" : event.venue}
                    </p>

                    <a href="#register" className="mt-4 px-6 py-2 rounded-lg bg-white font-medium" style={{ color: theme.primaryColor }}>
                        Register now
                    </a>
                </div>
            </header>

            {page.sections.map((section) => (
                <SectionView key={section.type} section={section} event={event} theme={theme} />
            ))}

            <RegistrationForm event={event} theme={theme} isPreview={isPreview} />

            <footer className="text-center text-sm opacity-70 pb-8">Organized by {event.organizerName}</footer>
        </div>
    );
};

export default LandingPageView;
