
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
    IconArrowUpRight,
    IconArrowRight,
    IconSparkles,
} from "@tabler/icons-react";

const API_URL =
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

const defaultContent = {
    siteName: "GlobalTechNext",
    badge: "LET'S BUILD SOMETHING GREAT",
    heading: "Ready to turn your vision into something remarkable?",
    description:
        "We help ambitious businesses transform ideas into meaningful digital experiences through strategy, design and technology.",
    sideDescription:
        "Have a project in mind? Let's discuss your goals, challenges and how we can bring your next big idea to life.",
    primaryButton: "Start Your Project",
    primaryLink: "/contact",
    secondaryButton: "Explore Our Work",
    secondaryLink: "/portfolio",
};

export default function AboutCTA() {
    const [settings, setSettings] = useState(defaultContent);

    useEffect(() => {
        const controller = new AbortController();

        const fetchSettings = async () => {
            try {
                const response = await fetch(
                    `${API_URL}/api/site-settings/public`,
                    {
                        cache: "no-store",
                        signal: controller.signal,
                    }
                );

                if (!response.ok) return;

                const result = await response.json();
                const data = result?.settings || {};

                setSettings({
                    siteName: data.siteName || defaultContent.siteName,
                    badge: data.ctaBadge || defaultContent.badge,
                    heading: data.ctaTitle || defaultContent.heading,
                    description:
                        data.ctaDescription || defaultContent.description,
                    sideDescription:
                        data.ctaSideDescription ||
                        defaultContent.sideDescription,
                    primaryButton:
                        data.ctaPrimaryButton || defaultContent.primaryButton,
                    primaryLink:
                        data.ctaPrimaryLink || defaultContent.primaryLink,
                    secondaryButton:
                        data.ctaSecondaryButton ||
                        defaultContent.secondaryButton,
                    secondaryLink:
                        data.ctaSecondaryLink ||
                        defaultContent.secondaryLink,
                });
            } catch (error) {
                if (error.name !== "AbortError") {
                    console.error("CTA settings error:", error);
                }
            }
        };

        fetchSettings();

        return () => controller.abort();
    }, []);

    const heading = settings.heading.trim();
    const words = heading.split(/\s+/);
    const highlightCount = Math.min(2, words.length);
    const normalHeading = words.slice(0, -highlightCount).join(" ");
    const highlightedHeading = words.slice(-highlightCount).join(" ");

    return (
        <section className="relative isolate w-full overflow-hidden bg-[#FCFBFA] py-14 sm:py-16 lg:py-[76px]">
            <div className="pointer-events-none absolute -right-40 -top-48 h-[520px] w-[520px] rounded-full bg-[#FF6500]/[0.045] blur-[130px]" />

            <div className="pointer-events-none absolute -bottom-48 -left-40 h-[450px] w-[450px] rounded-full bg-[#FF9A00]/[0.035] blur-[120px]" />

            <div className="relative mx-auto max-w-[1320px] px-5 sm:px-7 lg:px-8">
                <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,1fr)_310px] lg:gap-16 xl:grid-cols-[minmax(0,1fr)_340px] xl:gap-24">

                    <div className="relative pl-5 sm:pl-8 lg:pl-10">
                        <div className="absolute bottom-0 left-0 top-0 w-[3px] rounded-full bg-gradient-to-b from-[#FF4D00] via-[#FF7600] to-[#FFB000]" />

                        <div className="mb-6 inline-flex items-center gap-2.5">
                            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#FF6500]/[0.09] text-[#FF6500]">
                                <IconSparkles size={15} stroke={1.8} />
                            </span>

                            <span className="text-[9px] font-bold uppercase tracking-[2px] text-[#E85B0C] sm:text-[10px] sm:tracking-[2.5px]">
                                {settings.badge}
                            </span>
                        </div>

                        <h2 className="max-w-[850px] font-[Montserrat,sans-serif] text-[30px] font-extrabold leading-[1.28] tracking-[-1.1px] text-[#181818] sm:text-[42px] sm:leading-[1.19] sm:tracking-[-1.7px] lg:text-[52px] lg:leading-[1.16] lg:tracking-[-2px] xl:text-[58px]">
                            {normalHeading && (
                                <>
                                    {normalHeading}{" "}
                                </>
                            )}

                            <span className="bg-gradient-to-r from-[#F4511E] via-[#FF7200] to-[#F6A000] bg-clip-text text-transparent">
                                {highlightedHeading}
                            </span>
                        </h2>

                        <p className="mt-5 max-w-[610px] font-[Montserrat,sans-serif] text-[12px] font-medium leading-[1.95] tracking-[0.05px] text-[#77716F] sm:mt-6 sm:text-[13px] sm:leading-[1.9] lg:text-[14px]">
                            {settings.description}
                        </p>
                    </div>

                    <div className="relative lg:pl-1">
                        <div className="mb-6 flex items-center gap-2">
                            <span className="h-px w-7 bg-[#FF6500]" />

                            <span className="font-[Montserrat,sans-serif] text-[9px] font-bold uppercase tracking-[1.7px] text-[#A09A95]">
                                Let's Connect
                            </span>
                        </div>

                        <p className="mb-7 max-w-[310px] font-[Montserrat,sans-serif] text-[12px] font-medium leading-[1.9] text-[#77716F] sm:text-[13px]">
                            {settings.sideDescription}
                        </p>

                        <Link
                            href={settings.primaryLink}
                            className="group flex h-[60px] w-full items-center justify-between rounded-full bg-[#171717] py-1 pl-6 pr-1.5 text-white shadow-[0_12px_30px_rgba(0,0,0,0.09)] transition-all duration-300 hover:-translate-y-1 hover:bg-[#FF6500] hover:shadow-[0_16px_35px_rgba(255,101,0,0.19)] sm:h-[64px] sm:pl-7"
                        >
                            <span className="font-[Montserrat,sans-serif] text-[9px] font-bold uppercase tracking-[1.5px] sm:text-[10px]">
                                {settings.primaryButton}
                            </span>

                            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white text-[#171717] transition-transform duration-300 group-hover:rotate-45 sm:h-12 sm:w-12">
                                <IconArrowUpRight
                                    size={20}
                                    stroke={1.8}
                                />
                            </span>
                        </Link>

                        <Link
                            href={settings.secondaryLink}
                            className="group mt-6 inline-flex items-center gap-2.5 font-[Montserrat,sans-serif] text-[9px] font-bold uppercase tracking-[1.4px] text-[#77716F] transition-colors duration-300 hover:text-[#FF6500]"
                        >
                            {settings.secondaryButton}

                            <IconArrowRight
                                size={15}
                                stroke={1.8}
                                className="text-[#FF6500] transition-transform duration-300 group-hover:translate-x-1"
                            />
                        </Link>
                    </div>
                </div>

                <div className="mt-12 flex flex-col gap-5 border-t border-[#171717]/[0.08] pt-6 sm:mt-14 sm:pt-7 lg:mt-[68px] lg:flex-row lg:items-center lg:justify-between">
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-3 sm:gap-x-7">
                        {["Strategy", "UX & UI", "Development", "Digital Growth"].map(
                            (item, index) => (
                                <div
                                    key={item}
                                    className="flex items-center gap-4 sm:gap-7"
                                >
                                    <span className="font-[Montserrat,sans-serif] text-[9px] font-bold uppercase tracking-[1.2px] text-[#88827D]">
                                        {item}
                                    </span>

                                    {index !== 3 && (
                                        <span className="h-[4px] w-[4px] rounded-full bg-[#FF6500]" />
                                    )}
                                </div>
                            )
                        )}
                    </div>

                    <div className="flex items-center gap-2.5">
                        <span className="relative flex h-2 w-2">
                            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#FF6500]/40" />
                            <span className="relative inline-flex h-2 w-2 rounded-full bg-[#FF6500]" />
                        </span>

                        <span className="font-[Montserrat,sans-serif] text-[9px] font-bold uppercase tracking-[1.7px] text-[#77716F]">
                            {settings.siteName}
                        </span>
                    </div>
                </div>
            </div>
        </section>
    );
}
