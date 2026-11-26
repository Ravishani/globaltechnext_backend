
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

const API_URL =
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

const defaultHero = {
    heroBadge: "Welcome to GlobalTechNext",
    heroTitle: "Build Digital Experiences That Move Businesses Forward.",
    heroSubtitle: "Powering businesses with innovative technology.",
    heroDescription: "Powering businesses with innovative technology.",
    heroParagraph: "",
    heroButtonText: "Explore Our Services",
    heroButtonLink: "/services",
    heroSecondaryButtonText: "Contact Us",
    heroSecondaryButtonLink: "/contact",
};

const defaultVisual = {
    siteName: "GlobalTechNext",
    tagline: "Digital Solutions",
    logo: "",
    heroVisualBadge: "Innovation in action",
    heroVisualStatus: "Connected",
    heroVisualTitle: "Smarter Technology.",
    heroVisualHighlight: "Better Possibilities.",
    heroVisualDescription:
        "Creating digital experiences that make a difference.",
    heroVisualFooterLabel: "DESIGNED FOR GROWTH",
    heroVisualFooterText: "Think Digital.",
    heroVisualApproachLabel: "OUR APPROACH",
    heroVisualApproachText: "Technology. Strategy. Results.",
    heroVisualServices: [
        {
            title: "Web Development",
            description: "Modern web experiences",
            icon: "⌘",
        },
        {
            title: "Mobile Applications",
            description: "Android & iOS solutions",
            icon: "▣",
        },
        {
            title: "Fintech & Payment Solutions",
            description: "Intelligent financial technology",
            icon: "◈",
        },
    ],
};

const defaultHighlights = [
    "Creative Thinking",
    "Modern Technology",
    "Reliable Solutions",
];

function getText(value, fallback = "") {
    return typeof value === "string" && value.trim()
        ? value.trim()
        : fallback;
}

function getImageUrl(image) {
    if (!image) return "";

    if (/^https?:\/\//i.test(image)) {
        return image;
    }

    return `${API_URL.replace(/\/$/, "")}/${image.replace(/^\//, "")}`;
}

function HeroButton({ href, children, primary = false }) {
    const classes = `inline-flex min-h-[42px] items-center justify-center gap-2 rounded-md px-5 text-[12px] font-semibold transition-all duration-300 ${
        primary
            ? "bg-[#FF7A18] text-white shadow-md shadow-orange-950/20 hover:bg-white hover:text-[#172235]"
            : "border border-white/20 bg-white/[0.06] text-white hover:border-[#FF9A50] hover:bg-[#FF7A18]"
    }`;

    const url = href || "/";
    const external = /^https?:\/\//i.test(url);

    if (external) {
        return (
            <a
                href={url}
                target="_blank"
                rel="noopener noreferrer"
                className={classes}
            >
                {children}
            </a>
        );
    }

    return (
        <Link href={url} className={classes}>
            {children}
        </Link>
    );
}

function AnimatedHeading({ text }) {
    return (
        <h1 className="relative z-10 block w-full max-w-[680px] text-[34px] font-black leading-[1.15] tracking-[-0.02em] text-white sm:text-[43px] lg:text-[50px]">
            {text}
        </h1>
    );
}

function DashboardService({ service, featured = false }) {
    if (!service?.title) return null;

    if (featured) {
        return (
            <div className="group mt-2.5 flex items-center gap-2.5 rounded-lg border border-white/[0.08] bg-white/[0.045] p-3 transition-all duration-300 hover:border-[#FF9A50]/40 hover:bg-[#FF7A18]/10">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#FF7A18]/15 text-[#FFAD72] transition group-hover:bg-[#FF7A18]/25">
                    <span className="text-lg">
                        {service.icon || "◈"}
                    </span>
                </div>

                <div className="min-w-0 flex-1">
                    <h4 className="truncate text-[11px] font-bold text-white">
                        {service.title}
                    </h4>

                    {service.description && (
                        <p className="mt-1 line-clamp-1 text-[9px] text-[#9CAABB]">
                            {service.description}
                        </p>
                    )}
                </div>

                <span className="text-base text-[#FF9A50] transition group-hover:translate-x-1">
                    ↗
                </span>
            </div>
        );
    }

    return (
        <div className="group min-w-0 rounded-lg border border-white/[0.08] bg-white/[0.045] p-3 transition-all duration-300 hover:-translate-y-1 hover:border-[#FF9A50]/40 hover:bg-[#FF7A18]/10">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#FF7A18]/15 text-[#FFAD72] transition group-hover:bg-[#FF7A18]/25">
                <span className="text-lg">
                    {service.icon || "✳"}
                </span>
            </div>

            <h4 className="mt-2.5 line-clamp-1 text-[11px] font-bold text-white">
                {service.title}
            </h4>

            {service.description && (
                <p className="mt-1 line-clamp-2 text-[9px] leading-4 text-[#9CAABB]">
                    {service.description}
                </p>
            )}
        </div>
    );
}

function HeroVisual({ visual }) {
    const services = Array.isArray(visual.heroVisualServices)
        ? visual.heroVisualServices
              .filter((service) => service && service.title)
              .slice(0, 3)
        : [];

    const logoUrl = getImageUrl(visual.logo);

    return (
        <div className="relative mx-auto w-full max-w-[430px]">

            <div className="pointer-events-none absolute -right-8 top-8 h-48 w-48 rounded-full bg-[#FF7A18]/15 blur-[85px]" />

            <div className="pointer-events-none absolute -bottom-8 -left-8 h-40 w-40 rounded-full bg-blue-500/10 blur-[80px]" />

            <div className="relative rounded-xl border border-white/10 bg-white/[0.055] p-3 shadow-[0_25px_70px_rgba(0,0,0,0.35)] backdrop-blur-2xl">

                {/* Dashboard Header */}

                <div className="flex items-center justify-between gap-2 border-b border-white/10 px-1 pb-3">

                    <div className="flex min-w-0 items-center gap-2.5">

                        {logoUrl ? (
                            <img
                                src={logoUrl}
                                alt={visual.siteName}
                                className="h-9 w-9 shrink-0 rounded-lg border border-white/10 bg-white object-contain p-1"
                            />
                        ) : (
                            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-[#FFA45F] to-[#F26A14] text-white">
                                <span className="text-lg font-bold">
                                    {visual.siteName?.charAt(0) || "G"}
                                </span>
                            </div>
                        )}

                        <div className="min-w-0">
                            <p className="truncate text-[11px] font-bold text-white">
                                {visual.siteName}
                            </p>

                            <p className="truncate text-[9px] text-[#94A3B8]">
                                {visual.tagline}
                            </p>
                        </div>

                    </div>

                    {visual.heroVisualStatus && (
                        <div className="flex shrink-0 items-center gap-1.5 rounded-full border border-green-400/15 bg-green-400/10 px-2 py-1">
                            <span className="h-1.5 w-1.5 rounded-full bg-green-400" />

                            <span className="text-[9px] font-semibold text-green-300">
                                {visual.heroVisualStatus}
                            </span>
                        </div>
                    )}

                </div>

                {/* Main Feature Card */}

                <div className="relative mt-3 overflow-hidden rounded-lg border border-white/10 bg-gradient-to-br from-[#26364A] via-[#202B3B] to-[#35251F] p-4 sm:p-5">

                    <div className="pointer-events-none absolute -right-10 -top-12 h-36 w-36 rounded-full border border-[#FF9A50]/15" />

                    <div className="pointer-events-none absolute -right-5 -top-6 h-24 w-24 rounded-full border border-[#FF9A50]/20" />

                    <div className="pointer-events-none absolute bottom-0 right-0 h-24 w-24 rounded-full bg-[#FF7A18]/10 blur-3xl" />

                    <div className="relative flex items-center justify-between gap-2">
                        <p className="text-[9px] font-semibold uppercase tracking-[0.16em] text-[#AEBBC9]">
                            {visual.heroVisualBadge}
                        </p>

                        <span className="text-base text-[#FF9A50]">
                            ✳
                        </span>
                    </div>

                    {(visual.heroVisualTitle || visual.heroVisualHighlight) && (
                        <h3 className="relative mt-4 max-w-[260px] text-[19px] font-semibold leading-[1.35] tracking-[-0.01em] text-white">
                            {visual.heroVisualTitle}

                            {visual.heroVisualHighlight && (
                                <span className="block text-[#FF9A50]">
                                    {visual.heroVisualHighlight}
                                </span>
                            )}
                        </h3>
                    )}

                    {visual.heroVisualDescription && (
                        <p className="relative mt-2 max-w-[260px] text-[10px] leading-5 text-[#AEBBC9]">
                            {visual.heroVisualDescription}
                        </p>
                    )}

                    <div className="relative mt-5 flex items-center gap-1.5">
                        <span className="h-1 w-8 rounded-full bg-[#FF8B38]" />
                        <span className="h-1 w-4 rounded-full bg-white/20" />
                        <span className="h-1 w-4 rounded-full bg-white/20" />
                    </div>

                </div>

                {/* Dynamic Services */}

                {services.length > 0 && (
                    <>
                        <div className="mt-2.5 grid grid-cols-2 gap-2.5">
                            {services.slice(0, 2).map((service, index) => (
                                <DashboardService
                                    key={service._id || service.title || index}
                                    service={service}
                                />
                            ))}
                        </div>

                        {services[2] && (
                            <DashboardService
                                service={services[2]}
                                featured
                            />
                        )}
                    </>
                )}

                {/* Dashboard Footer */}

                {(visual.heroVisualFooterLabel || visual.heroVisualFooterText) && (
                    <div className="mt-3 flex items-center justify-between gap-2 border-t border-white/10 px-1 pt-3">
                        <p className="text-[9px] font-medium tracking-wide text-[#8795A7]">
                            {visual.heroVisualFooterLabel}
                        </p>

                        <p className="text-[9px] font-semibold text-[#FF9A50]">
                            {visual.heroVisualFooterText}
                        </p>
                    </div>
                )}

            </div>

            {/* Floating Label */}

            {(visual.heroVisualApproachLabel || visual.heroVisualApproachText) && (
                <div className="absolute -bottom-3 -left-3 hidden rounded-lg border border-white/10 bg-[#1A293A]/95 px-3 py-2.5 shadow-xl backdrop-blur-md sm:block">
                    <p className="text-[8px] font-semibold tracking-wider text-[#94A3B8]">
                        {visual.heroVisualApproachLabel}
                    </p>

                    <p className="mt-1 text-[10px] font-bold text-white">
                        {visual.heroVisualApproachText}
                    </p>
                </div>
            )}

        </div>
    );
}

export default function Banner() {
    const [hero, setHero] = useState(defaultHero);
    const [visual, setVisual] = useState(defaultVisual);
    const [highlightsList, setHighlightsList] = useState(defaultHighlights);

    useEffect(() => {
        const controller = new AbortController();

        async function getHeroSettings() {
            try {
                const response = await fetch(
                    `${API_URL}/api/site-settings/public`,
                    {
                        method: "GET",
                        cache: "no-store",
                        signal: controller.signal,
                    }
                );

                if (!response.ok) {
                    throw new Error(
                        `API request failed: ${response.status}`
                    );
                }

                const result = await response.json();

                console.log("Site Settings API:", result);

                const settings =
                    result?.settings ||
                    result?.siteSettings ||
                    result?.data?.settings ||
                    result?.data ||
                    result;

                if (!settings || typeof settings !== "object") {
                    throw new Error("Invalid site settings response");
                }

                // Hero Content

                const updatedHero = {
                    heroBadge: getText(
                        settings.heroBadge,
                        defaultHero.heroBadge
                    ),

                    heroTitle: getText(
                        settings.heroTitle || settings.heroHeading,
                        defaultHero.heroTitle
                    ),

                    heroSubtitle: getText(
                        settings.heroSubtitle,
                        defaultHero.heroSubtitle
                    ),

                    heroDescription: getText(
                        settings.heroDescription,
                        defaultHero.heroDescription
                    ),

                    heroParagraph: getText(
                        settings.heroParagraph ||
                        settings.heroAdditionalParagraph,
                        ""
                    ),

                    heroButtonText: getText(
                        settings.heroButtonText ||
                        settings.heroPrimaryButtonText,
                        defaultHero.heroButtonText
                    ),

                    heroButtonLink: getText(
                        settings.heroButtonLink ||
                        settings.heroPrimaryButtonLink,
                        defaultHero.heroButtonLink
                    ),

                    heroSecondaryButtonText: getText(
                        settings.heroSecondaryButtonText,
                        defaultHero.heroSecondaryButtonText
                    ),

                    heroSecondaryButtonLink: getText(
                        settings.heroSecondaryButtonLink,
                        defaultHero.heroSecondaryButtonLink
                    ),
                };

                // Dashboard Content

                const rawServices = Array.isArray(
                    settings.heroVisualServices
                )
                    ? settings.heroVisualServices
                    : [];

                const updatedVisual = {
                    siteName: getText(
                        settings.siteName,
                        defaultVisual.siteName
                    ),

                    tagline: getText(
                        settings.tagline,
                        defaultVisual.tagline
                    ),

                    logo: getText(
                        settings.logo,
                        defaultVisual.logo
                    ),

                    heroVisualBadge: getText(
                        settings.heroVisualBadge,
                        defaultVisual.heroVisualBadge
                    ),

                    heroVisualStatus: getText(
                        settings.heroVisualStatus,
                        defaultVisual.heroVisualStatus
                    ),

                    heroVisualTitle: getText(
                        settings.heroVisualTitle,
                        defaultVisual.heroVisualTitle
                    ),

                    heroVisualHighlight: getText(
                        settings.heroVisualHighlight,
                        defaultVisual.heroVisualHighlight
                    ),

                    heroVisualDescription: getText(
                        settings.heroVisualDescription,
                        defaultVisual.heroVisualDescription
                    ),

                    heroVisualFooterLabel: getText(
                        settings.heroVisualFooterLabel,
                        defaultVisual.heroVisualFooterLabel
                    ),

                    heroVisualFooterText: getText(
                        settings.heroVisualFooterText,
                        defaultVisual.heroVisualFooterText
                    ),

                    heroVisualApproachLabel: getText(
                        settings.heroVisualApproachLabel,
                        defaultVisual.heroVisualApproachLabel
                    ),

                    heroVisualApproachText: getText(
                        settings.heroVisualApproachText,
                        defaultVisual.heroVisualApproachText
                    ),

                    heroVisualServices: rawServices.length
                        ? rawServices
                        : defaultVisual.heroVisualServices,
                };

                // Optional Dynamic Highlights

                const updatedHighlights = Array.isArray(
                    settings.heroHighlights
                )
                    ? settings.heroHighlights.filter(
                          (item) =>
                              typeof item === "string" &&
                              item.trim()
                      )
                    : defaultHighlights;

                console.log("Updated Hero:", updatedHero);
                console.log("Updated Hero Visual:", updatedVisual);

                setHero(updatedHero);
                setVisual(updatedVisual);
                setHighlightsList(updatedHighlights);

            } catch (error) {
                if (error.name !== "AbortError") {
                    console.error("Hero settings error:", error);
                }
            }
        }

        getHeroSettings();

        return () => controller.abort();
    }, []);

    return (
        <section className="hero-section relative isolate overflow-hidden bg-[#101827]">

            {/* Background */}

            <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-[#101827] via-[#172438] to-[#321F19]" />

            <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_85%_50%,rgba(255,122,24,0.16),transparent_48%)]" />

            <div className="pointer-events-none absolute -right-32 -top-40 h-[350px] w-[350px] rounded-full bg-[#FF7A18]/10 blur-[110px]" />

            <div className="pointer-events-none absolute -bottom-40 left-[20%] h-[300px] w-[300px] rounded-full bg-[#315C83]/15 blur-[100px]" />

            <div className="hero-grid-pattern pointer-events-none absolute inset-0" />
            <div className="relative mx-auto grid max-w-[1320px] items-center gap-9 px-5 py-10 sm:px-6 sm:py-12 lg:grid-cols-[1.05fr_0.95fr] lg:gap-12 lg:px-8 lg:py-[58px]">

                {/* Left Content */}

                <div className="relative z-10 w-full max-w-[650px]">

                    {hero.heroBadge && (
                        <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#FF9A50]/25 bg-[#FF7A18]/10 px-3 py-1.5 text-[10px] font-semibold tracking-wide text-[#FFB77F] backdrop-blur-md">
                            <span className="h-1.5 w-1.5 rounded-full bg-[#FF8B38] shadow-[0_0_8px_#FF8B38]" />
                            {hero.heroBadge}
                        </div>
                    )}

                    {hero.heroSubtitle && (
                        <p className="mb-3 text-[10px] font-bold uppercase tracking-[0.2em] text-[#FF9A50]">
                            {hero.heroSubtitle}
                        </p>
                    )}

                    {/* Main Heading */}

                    <AnimatedHeading text={hero.heroTitle} />

                    {hero.heroDescription && (
                        <p className="mt-4 max-w-[510px] text-[13px] leading-[1.85] text-[#D0D8E2] sm:text-[14px]">
                            {hero.heroDescription}
                        </p>
                    )}

                    {hero.heroParagraph && (
                        <p className="mt-2 max-w-[500px] text-[12px] leading-6 text-[#AEBBC9]">
                            {hero.heroParagraph}
                        </p>
                    )}

                    {/* Buttons */}

                    <div className="mt-6 flex flex-wrap items-center gap-2.5">

                        {hero.heroButtonText && (
                            <HeroButton
                                href={hero.heroButtonLink}
                                primary
                            >
                                {hero.heroButtonText}
                                <span className="text-[15px]">↗</span>
                            </HeroButton>
                        )}

                        {hero.heroSecondaryButtonText && (
                            <HeroButton
                                href={hero.heroSecondaryButtonLink}
                            >
                                {hero.heroSecondaryButtonText}
                                <span className="text-[15px]">↗</span>
                            </HeroButton>
                        )}

                    </div>

                    {/* Highlights */}

                    {highlightsList.length > 0 && (
                        <div className="mt-7 flex flex-wrap gap-x-5 gap-y-2 border-t border-white/10 pt-4">
                            {highlightsList.map((item, index) => (
                                <div
                                    key={`${item}-${index}`}
                                    className="flex items-center gap-2 text-[10px] font-medium text-[#C4CEDA]"
                                >
                                    <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[#FF7A18]/15 text-[9px] font-bold text-[#FF9A50]">
                                        ✓
                                    </span>
                                    {item}
                                </div>
                            ))}
                        </div>
                    )}

                </div>

                {/* Right Dynamic Dashboard */}

                <div className="relative z-10 w-full">
                    <HeroVisual visual={visual} />
                </div>

            </div>

        </section>
    );
}
