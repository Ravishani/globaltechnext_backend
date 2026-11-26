
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

import {
    IconCode,
    IconDeviceMobile,
    IconCreditCard,
    IconPalette,
    IconRocket,
    IconChartBar,
    IconShieldCheck,
    IconBulb,
    IconCheck,
    IconArrowRight,
    IconWorld,
    IconSettings,
    IconSparkles,
    IconDatabase,
    IconCloud,
    IconBrandAndroid,
    IconBrandApple,
} from "@tabler/icons-react";

const API_URL =
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

const features = [
    "Business-focused digital solutions",
    "Modern and scalable technology",
    "Reliable development and support",
    "Customer-centric approach",
];

const highlights = [
    {
        icon: IconCode,
        title: "Technology",
        description: "Modern digital solutions",
    },
    {
        icon: IconBulb,
        title: "Innovation",
        description: "Ideas into possibilities",
    },
    {
        icon: IconShieldCheck,
        title: "Reliability",
        description: "Quality you can trust",
    },
    {
        icon: IconWorld,
        title: "Business Growth",
        description: "Built for your success",
    },
];

function AboutSkeleton() {
    return (
        <section className="bg-white py-11 sm:py-14 lg:py-16">
            <div className="mx-auto grid max-w-[1320px] gap-10 px-5 sm:px-6 lg:grid-cols-2 lg:items-center lg:px-8">
                <div className="h-[340px] animate-pulse rounded-2xl bg-gray-100" />
                <div className="animate-pulse space-y-4">
                    <div className="h-5 w-28 rounded bg-gray-100" />
                    <div className="h-10 w-3/4 rounded bg-gray-100" />
                    <div className="h-4 w-full rounded bg-gray-100" />
                    <div className="h-4 w-5/6 rounded bg-gray-100" />
                </div>
            </div>
        </section>
    );
}

function FloatingIcon({ children, className = "" }) {
    return (
        <div
            className={`absolute z-20 flex h-11 w-11 items-center justify-center rounded-xl border border-white/80 bg-white text-orange-600 shadow-[0_8px_25px_rgba(30,30,30,0.10)] sm:h-12 sm:w-12 ${className}`}
        >
            {children}
        </div>
    );
}

function TechnologyVisual() {
    return (
        <div className="relative mx-auto flex min-h-[350px] w-full max-w-[520px] items-center justify-center sm:min-h-[410px] lg:min-h-[450px]">

            {/* Background Glow */}

            <div className="pointer-events-none absolute left-1/2 top-1/2 h-[300px] w-[300px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-orange-100/80 blur-[75px] sm:h-[360px] sm:w-[360px]" />

            {/* Decorative Circles */}

            <div className="absolute left-1/2 top-1/2 h-[285px] w-[285px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-orange-200/80 sm:h-[350px] sm:w-[350px]" />

            <div className="absolute left-1/2 top-1/2 h-[235px] w-[235px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-dashed border-orange-300/70 sm:h-[290px] sm:w-[290px]" />

            <div className="absolute left-1/2 top-1/2 h-[180px] w-[180px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-orange-200 sm:h-[220px] sm:w-[220px]" />

            {/* Main Illustration */}

            <div className="relative z-10 flex h-[155px] w-[155px] items-center justify-center rounded-full bg-gradient-to-br from-orange-400 via-orange-500 to-orange-600 shadow-[0_18px_60px_rgba(249,115,22,0.25)] sm:h-[185px] sm:w-[185px]">

                <div className="absolute inset-[10px] rounded-full border border-white/25" />

                <div className="relative flex h-[105px] w-[105px] items-center justify-center rounded-full border border-white/25 bg-white/10 text-white backdrop-blur-sm sm:h-[125px] sm:w-[125px]">
                    <IconCode
                        size={65}
                        stroke={1.3}
                        className="sm:hidden"
                    />
                    <IconCode
                        size={78}
                        stroke={1.3}
                        className="hidden sm:block"
                    />
                </div>

                <div className="absolute right-5 top-5 h-2.5 w-2.5 rounded-full bg-white/80" />
                <div className="absolute bottom-7 left-6 h-2 w-2 rounded-full bg-white/60" />

            </div>

            {/* Floating Technology Icons */}

            <FloatingIcon className="left-[10%] top-[15%]">
                <IconPalette size={22} stroke={1.7} />
            </FloatingIcon>

            <FloatingIcon className="right-[10%] top-[17%]">
                <IconDeviceMobile size={22} stroke={1.7} />
            </FloatingIcon>

            <FloatingIcon className="bottom-[16%] left-[11%]">
                <IconCreditCard size={22} stroke={1.7} />
            </FloatingIcon>

            <FloatingIcon className="bottom-[13%] right-[10%]">
                <IconChartBar size={22} stroke={1.7} />
            </FloatingIcon>

            <FloatingIcon className="left-[1%] top-[48%] !h-9 !w-9">
                <IconDatabase size={17} stroke={1.7} />
            </FloatingIcon>

            <FloatingIcon className="right-[1%] top-[49%] !h-9 !w-9">
                <IconCloud size={17} stroke={1.7} />
            </FloatingIcon>

            {/* Decorative Dots */}

            <div className="absolute left-[24%] top-[5%] h-2 w-2 rounded-full bg-orange-400" />
            <div className="absolute right-[24%] top-[8%] h-1.5 w-1.5 rounded-full bg-orange-300" />
            <div className="absolute bottom-[5%] left-[34%] h-2 w-2 rounded-full bg-orange-300" />
            <div className="absolute bottom-[8%] right-[29%] h-2.5 w-2.5 rounded-full bg-orange-400" />

            {/* Small Accent Label */}

            <div className="absolute bottom-1 left-1/2 z-20 -translate-x-1/2 whitespace-nowrap rounded-full border border-orange-100 bg-white/90 px-3.5 py-2 shadow-sm backdrop-blur-sm">
                <div className="flex items-center gap-2">
                    <span className="flex h-5 w-5 items-center justify-center rounded-full bg-orange-500 text-white">
                        <IconSparkles size={12} stroke={2} />
                    </span>
                    <span className="text-[9px] font-semibold uppercase tracking-[0.12em] text-[#444]">
                        Innovation meets technology
                    </span>
                </div>
            </div>

        </div>
    );
}

export default function AboutSection() {
    const [settings, setSettings] = useState({});
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const controller = new AbortController();

        const fetchSettings = async () => {
            try {
                const response = await fetch(
                    `${API_URL}/api/site-settings/public`,
                    {
                        method: "GET",
                        headers: {
                            Accept: "application/json",
                        },
                        cache: "no-store",
                        signal: controller.signal,
                    }
                );

                if (!response.ok) {
                    throw new Error("Unable to load site settings.");
                }

                const result = await response.json();
                setSettings(result.settings || {});
            } catch (error) {
                if (error.name !== "AbortError") {
                    console.error("About section:", error);
                }
            } finally {
                if (!controller.signal.aborted) {
                    setLoading(false);
                }
            }
        };

        fetchSettings();

        return () => controller.abort();
    }, []);

    if (loading) {
        return <AboutSkeleton />;
    }

    const siteName = settings.siteName || "GlobalTechNext";

    const title =
        settings.aboutTitle ||
        "Technology That Moves Your Business Forward.";

    const description =
        settings.aboutDescription ||
        "We combine creativity, technology and business understanding to deliver smart digital solutions that help businesses grow, perform and stay ahead.";

    const paragraph =
        settings.aboutParagraph ||
        "From digital experiences to intelligent payment solutions, we help businesses simplify complex processes, connect with customers and unlock new opportunities through technology.";

    const badge = settings.aboutBadge || `About ${siteName}`;

    return (
        <section className="relative overflow-hidden bg-[#FAFAF9] py-11 sm:py-14 lg:py-16">

            {/* Background Effects */}

            <div className="pointer-events-none absolute -left-32 top-0 h-72 w-72 rounded-full bg-orange-400/[0.08] blur-[100px]" />

            <div className="pointer-events-none absolute -right-32 bottom-0 h-72 w-72 rounded-full bg-orange-300/[0.10] blur-[100px]" />

            <div className="relative mx-auto max-w-[1320px] px-5 sm:px-6 lg:px-8">

                <div className="grid items-center gap-8 lg:grid-cols-2 lg:gap-12">

                    {/* Left Illustration - No Card */}

                    <div className="relative min-w-0">
                        <TechnologyVisual />
                    </div>

                    {/* Right About Content */}

                    <div className="min-w-0">

                        <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-orange-200 bg-orange-50 px-2.5 py-1">
                            <span className="h-1.5 w-1.5 rounded-full bg-orange-500" />

                            <span className="text-[9px] font-semibold uppercase tracking-[0.15em] text-orange-600">
                                {badge}
                            </span>
                        </div>

                        <h2 className="block w-full max-w-[680px] text-[34px] font-black leading-[1.15] tracking-[-0.02em] text-[#171717] sm:text-[34px] lg:text-[40px]">
                            {title}
                        </h2>

                        <p className="mt-4 max-w-[560px] text-[13px] leading-[1.85] text-[#555B65] sm:text-[14px]">
                            {description}
                        </p>

                        <p className="mt-3 max-w-[560px] text-[12px] leading-[1.85] text-gray-500 sm:text-[13px]">
                            {paragraph}
                        </p>

                        {/* Feature List */}

                        <div className="mt-5 grid gap-x-5 gap-y-3 sm:grid-cols-2">

                            {features.map((feature, index) => (
                                <div
                                    key={index}
                                    className="flex items-start gap-2.5"
                                >
                                    <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-orange-100 text-orange-600">
                                        <IconCheck size={12} stroke={2.2} />
                                    </span>

                                    <span className="text-[11px] font-medium leading-5 text-[#454545]">
                                        {feature}
                                    </span>
                                </div>
                            ))}

                        </div>

                        {/* CTA Buttons */}

                        <div className="mt-7 flex flex-wrap items-center gap-3">

                            <Link
                                href="/about"
                                className="inline-flex items-center gap-2 rounded-md bg-orange-500 px-4 py-2.5 text-[11px] font-semibold text-white shadow-sm shadow-orange-500/15 transition hover:bg-orange-600"
                            >
                                Discover More
                                <IconArrowRight size={15} stroke={1.8} />
                            </Link>

                            <Link
                                href="/contact"
                                className="inline-flex items-center gap-2 rounded-md border border-gray-200 bg-white px-4 py-2.5 text-[11px] font-semibold text-[#333] transition hover:border-orange-500 hover:text-orange-600"
                            >
                                Let's Talk
                                <IconArrowRight size={15} stroke={1.8} />
                            </Link>

                        </div>

                    </div>

                </div>

                {/* Bottom Highlights */}

                <div className="mt-8 grid grid-cols-2 gap-3 border-t border-gray-200 pt-6 sm:mt-10 sm:grid-cols-4">

                    {highlights.map((item, index) => {
                        const HighlightIcon = item.icon;

                        return (
                            <div
                                key={index}
                                className="flex items-center gap-3 rounded-lg p-2 transition hover:bg-orange-50/70"
                            >
                                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-orange-100 bg-orange-50 text-orange-600">
                                    <HighlightIcon size={18} stroke={1.7} />
                                </div>

                                <div className="min-w-0">
                                    <h4 className="text-[11px] font-semibold text-[#222]">
                                        {item.title}
                                    </h4>

                                    <p className="mt-0.5 text-[9px] leading-4 text-gray-500">
                                        {item.description}
                                    </p>
                                </div>
                            </div>
                        );
                    })}

                </div>

            </div>
        </section>
    );
}
