
import { Montserrat } from "next/font/google";
import "./globals.css";
import { Suspense } from "react";
import MainLayout from "./MainLayout";
import VisitorTracker from "./VisitorTracker";

const montserrat = Montserrat({
    variable: "--font-montserrat",
    subsets: ["latin"],
    weight: ["400", "500", "600", "700", "800", "900"],
    display: "swap",
});

const SITE_URL = (
    process.env.NEXT_PUBLIC_SITE_URL || "https://globaltechnext.com"
).replace(/\/+$/, "");

const API_URL = (
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"
).replace(/\/+$/, "");

async function getSiteSettings() {
    try {
        const response = await fetch(`${API_URL}/api/site-settings/public`, {
            next: {
                revalidate: 300,
            },
        });

        if (!response.ok) {
            return null;
        }

        const data = await response.json();

        return data.settings || data.siteSetting || data.data || data;
    } catch (error) {
        console.error("Site Settings Error:", error);
        return null;
    }
}

export async function generateMetadata() {
    const settings = await getSiteSettings();

    const faviconPath =
        settings?.favicon ||
        settings?.faviconImage ||
        settings?.siteFavicon ||
        "/favicon.ico";

    const faviconUrl = /^https?:\/\//i.test(faviconPath)
        ? faviconPath
        : `${API_URL}${faviconPath.startsWith("/") ? "" : "/"}${faviconPath}`;

    return {
        metadataBase: new URL(SITE_URL),

        title: {
            default: "GlobalTechNext | Smart Digital Payment Solutions",
            template: "%s | GlobalTechNext",
        },

        description:
            "GlobalTechNext delivers innovative digital payment, fintech, recharge, BBPS, DMT, gift card, web development and business technology solutions.",

        applicationName: "GlobalTechNext",

        keywords: [
            "GlobalTechNext",
            "Digital Payment Solutions",
            "Fintech Solutions",
            "BBPS",
            "DMT Services",
            "Mobile Recharge",
            "Gift Card Solutions",
            "Web Development",
            "Business Technology Solutions",
        ],

        authors: [
            {
                name: "GlobalTechNext",
                url: SITE_URL,
            },
        ],

        creator: "GlobalTechNext",
        publisher: "GlobalTechNext",

        icons: {
            icon: [{ url: faviconUrl }],
            shortcut: faviconUrl,
            apple: faviconUrl,
        },

        alternates: {
            canonical: SITE_URL,
        },

        openGraph: {
            type: "website",
            locale: "en_IN",
            url: SITE_URL,
            siteName: "GlobalTechNext",
            title: "GlobalTechNext | Smart Digital Payment Solutions",
            description:
                "Explore innovative fintech, digital payment, recharge, BBPS, DMT and business technology solutions with GlobalTechNext.",
        },

        twitter: {
            card: "summary_large_image",
            title: "GlobalTechNext | Smart Digital Payment Solutions",
            description:
                "Innovative digital payment, fintech and business technology solutions by GlobalTechNext.",
        },

        robots: {
            index: true,
            follow: true,
            googleBot: {
                index: true,
                follow: true,
                "max-image-preview": "large",
                "max-snippet": -1,
                "max-video-preview": -1,
            },
        },

        category: "technology",
    };
}

export default function RootLayout({ children }) {
    return (
        <html lang="en" className={montserrat.variable}>
            <body className="min-h-screen font-sans antialiased">
                <Suspense fallback={null}>
                    <VisitorTracker />
                </Suspense>

                <MainLayout>{children}</MainLayout>
            </body>
        </html>
    );
}
