
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

const API_URL = (
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"
).replace(/\/+$/, "");

const iconPaths = {
    IconCode: <><path d="m8 17-5-5 5-5" /><path d="m16 7 5 5-5 5" /><path d="m14 4-4 16" /></>,
    IconDeviceMobile: <><rect x="7" y="2" width="10" height="20" rx="2" /><path d="M11 18h2" /></>,
    IconCreditCard: <><rect x="2" y="5" width="20" height="14" rx="2" /><path d="M2 10h20M6 15h3" /></>,
    IconPalette: <><circle cx="13.5" cy="6.5" r=".5" /><circle cx="17.5" cy="10.5" r=".5" /><circle cx="8.5" cy="7.5" r=".5" /><circle cx="6.5" cy="12.5" r=".5" /><path d="M12 22a10 10 0 1 1 10-10c0 1.7-1.3 3-3 3h-2a2 2 0 0 0-2 2c0 .6.2 1.1.5 1.5.5.6.1 1.5-.7 1.5H12Z" /></>,
    IconSettings: <><circle cx="12" cy="12" r="3" /><path d="m19.4 15 .1.1 1.4 1.1-1.4 2.4-1.7-.7a8 8 0 0 1-1.8 1l-.3 1.8h-2.8l-.3-1.8a8 8 0 0 1-1.8-1l-1.7.7-1.4-2.4 1.4-1.1a8 8 0 0 1 0-2l-1.4-1.1 1.4-2.4 1.7.7a8 8 0 0 1 1.8-1l.3-1.8h2.8l.3 1.8a8 8 0 0 1 1.8 1l1.7-.7 1.4 2.4-1.4 1.1a8 8 0 0 1 0 2Z" /></>,
    IconSearch: <><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></>,
    IconGauge: <><path d="M12 14 16 10M3.3 17a10 10 0 1 1 17.4 0M12 22v-2" /></>,
    IconAward: <><circle cx="12" cy="8" r="6" /><path d="m8.2 13-1.2 9 5-3 5 3-1.2-9" /></>,
    IconUsers: <><path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="10" cy="7" r="4" /><path d="M20 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" /></>,
    IconTrendingUp: <><path d="m22 7-8.5 8.5-5-5L2 17M16 7h6v6" /></>,
    IconDeviceDesktop: <><rect x="2" y="3" width="20" height="14" rx="2" /><path d="M8 21h8M12 17v4" /></>,
    IconBrandAndroid: <><path d="M5 9h14v8a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V9ZM3 10h18M8 3l-2-2M16 3l2-2" /><path d="M8 13v2M16 13v2M12 3a7 7 0 0 0-7 6h14a7 7 0 0 0-7-6Z" /></>,
    IconBrandApple: <><path d="M12 7c-2-4-8-2-8 4 0 5 3 10 5 10 1 0 2-1 3-1s2 1 3 1c2 0 5-5 5-9 0-3-2-5-5-5-1 0-2 0-3 0ZM12 6c0-3 2-5 5-5" /></>,
    IconBrush: <><path d="m14 6 4-4 4 4-4 4M18 10l-8 8M10 18c-1 1-2 1-4 1-2 0-4 1-4 3 4 1 8-1 9-4" /></>,
    IconPlugConnected: <><path d="m9 7 6 6M6 10l-3 3a4 4 0 0 0 6 6l3-3M18 14l3-3a4 4 0 0 0-6-6l-3 3" /></>,
    IconMessageCircle: <><path d="M21 11.5a8.5 8.5 0 0 1-12.5 7.5L3 21l2-5.5A8.5 8.5 0 1 1 21 11.5Z" /></>,
    IconRocket: <><path d="M4.5 16.5c-1.5 1.2-2 5-2 5s3.8-.5 5-2c.7-.8.7-2.1-.1-2.9a2 2 0 0 0-2.9-.1ZM12 15l-3-3a22 22 0 0 1 2-3c4-4 9-4 9-4s0 5-4 9a22 22 0 0 1-4 2Z" /><path d="m9 12-5 1 3 3M12 15l-1 5 3-3" /></>,
    IconReceipt: <><path d="M4 2v20l4-2 4 2 4-2 4 2V2l-4 2-4-2-4 2-4-2ZM8 9h8M8 13h8M8 17h4" /></>,
    IconTransfer: <><path d="m16 3 4 4-4 4M20 7H4M8 21l-4-4 4-4M4 17h16" /></>,
    IconBolt: <><path d="m13 2-3 8H4l7 12 3-9h6L13 2Z" /></>,
    IconChartBar: <><path d="M3 3v18h18" /><rect x="7" y="12" width="3" height="6" rx="1" /><rect x="14" y="7" width="3" height="11" rx="1" /></>,
};

function ServiceIcon({ name }) {
    return (
        <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-[19px] w-[19px]"
            aria-hidden="true"
        >
            {iconPaths[name] || iconPaths.IconCode}
        </svg>
    );
}

function ArrowIcon() {
    return (
        <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-3.5 w-3.5"
            aria-hidden="true"
        >
            <path d="M5 12h14M13 6l6 6-6 6" />
        </svg>
    );
}

function CheckIcon() {
    return (
        <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-3 w-3"
            aria-hidden="true"
        >
            <path d="m5 12 4 4L19 6" />
        </svg>
    );
}

function ServiceSkeleton() {
    return (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((item) => (
                <div
                    key={item}
                    className="animate-pulse rounded-xl border border-[#EAE3D9] bg-white p-5"
                >
                    <div className="mb-4 h-10 w-10 rounded-lg bg-[#F4EDE4]" />
                    <div className="mb-3 h-3 w-24 rounded bg-[#F0E9E0]" />
                    <div className="mb-3 h-5 w-3/4 rounded bg-[#EDE6DD]" />
                    <div className="mb-2 h-3 w-full rounded bg-[#F0E9E0]" />
                    <div className="h-3 w-2/3 rounded bg-[#F0E9E0]" />
                </div>
            ))}
        </div>
    );
}

function getCategory(service) {
    if (service.categoryName) return service.categoryName;

    if (service.categoryId && typeof service.categoryId === "object") {
        return service.categoryId.name || "Our Services";
    }

    return "Our Services";
}

function getDescription(service) {
    return service.shortDescription || service.description || service.tagline || "";
}

function getServiceLink(service) {
    return service.slug ? `/services/${service.slug}` : "/services";
}

function getCtaLink(service) {
    return service.ctaButtonUrl || "/contact";
}

export default function ServiceList() {
    const [services, setServices] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const controller = new AbortController();

        const fetchServices = async () => {
            try {
                setLoading(true);
                setError("");

                const response = await fetch(`${API_URL}/api/services`, {
                    method: "GET",
                    signal: controller.signal,
                    cache: "no-store",
                    headers: {
                        Accept: "application/json",
                    },
                });

                if (!response.ok) {
                    throw new Error(`Unable to load services (${response.status}).`);
                }

                const result = await response.json();

                const serviceData = Array.isArray(result)
                    ? result
                    : result.services || result.data || [];

                if (!Array.isArray(serviceData)) {
                    throw new Error("Invalid services response.");
                }

                setServices(
                    serviceData
                        .filter((service) => service && service.status !== false)
                        .sort(
                            (a, b) =>
                                Number(a.sortOrder || 0) -
                                Number(b.sortOrder || 0)
                        )
                );
            } catch (err) {
                if (err.name !== "AbortError") {
                    setError(err.message || "Something went wrong.");
                }
            } finally {
                if (!controller.signal.aborted) {
                    setLoading(false);
                }
            }
        };

        fetchServices();

        return () => controller.abort();
    }, []);

    return (
        <section className="relative overflow-hidden bg-[#F7F3ED] py-12 sm:py-14 lg:py-16">
            <div className="pointer-events-none absolute -left-32 top-10 h-72 w-72 rounded-full bg-[#F58213]/[0.07] blur-[100px]" />
            <div className="pointer-events-none absolute -right-32 bottom-0 h-72 w-72 rounded-full bg-[#D9A0A5]/[0.13] blur-[100px]" />

            <div className="relative mx-auto max-w-[1320px] px-5 sm:px-6 lg:px-8">

                {/* Heading */}
                <div className="mb-8 flex flex-col justify-between gap-4 sm:mb-9 md:flex-row md:items-end">
                    <div className="max-w-2xl">
                        <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-[#F58213]/20 bg-[#FFF7ED] px-3 py-1.5">
                            <span className="h-1.5 w-1.5 rounded-full bg-[#F58213]" />
                            <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#B96318]">
                                Our Services
                            </span>
                        </div>

                        <h2 className="text-[30px] font-extrabold leading-[1.2] tracking-tight text-[#292522] sm:text-[36px] lg:text-[40px]">
                            Digital Solutions That{" "}
                            <span className="text-[#E87516]">
                                Move Business Forward.
                            </span>
                        </h2>

                        <p className="mt-3 max-w-[540px] text-[13px] leading-[1.85] text-[#77716B] sm:text-[14px]">
                            Smart technology and digital solutions designed to simplify operations,
                            strengthen your brand and accelerate business growth.
                        </p>
                    </div>

                    <Link
                        href="/services"
                        className="group inline-flex w-fit items-center gap-2 rounded-lg border border-[#E5DACE] bg-white px-4 py-2.5 text-[11px] font-semibold text-[#49413A] shadow-sm transition-all hover:border-[#F58213] hover:text-[#D96B0B]"
                    >
                        Explore All Services
                        <ArrowIcon />
                    </Link>
                </div>

                {/* Loading */}
                {loading && <ServiceSkeleton />}

                {/* Error */}
                {!loading && error && (
                    <div className="rounded-xl border border-red-200 bg-white px-5 py-12 text-center shadow-sm">
                        <p className="text-sm font-semibold text-[#3A302A]">
                            Unable to load services
                        </p>
                        <p className="mt-2 text-xs text-[#8A8178]">{error}</p>
                        <button
                            onClick={() => window.location.reload()}
                            className="mt-5 rounded-lg bg-[#E87516] px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-[#CB610D]"
                        >
                            Try Again
                        </button>
                    </div>
                )}

                {/* Empty */}
                {!loading && !error && services.length === 0 && (
                    <div className="rounded-xl border border-dashed border-[#DCD2C6] bg-white px-5 py-14 text-center">
                        <p className="text-sm font-semibold text-[#3A302A]">
                            No services available at the moment.
                        </p>
                        <p className="mt-2 text-xs text-[#8A8178]">
                            Please check back soon.
                        </p>
                    </div>
                )}

                {/* Service Cards */}
                {!loading && !error && services.length > 0 && (
                    <div className="grid items-stretch gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        {services.map((service, index) => {
                            const features = (
                                Array.isArray(service.features)
                                    ? service.features
                                    : []
                            )
                                .filter((feature) => feature?.title)
                                .slice(0, 2);

                            const technologies = (
                                Array.isArray(service.technologies)
                                    ? service.technologies
                                    : []
                            )
                                .filter(Boolean)
                                .slice(0, 4);

                            const description = getDescription(service);

                            return (
                                <article
                                    key={service._id || service.id || service.slug || index}
                                    className="group relative flex min-w-0 flex-col overflow-hidden rounded-xl border border-[#E9E1D7] bg-white p-5 shadow-[0_3px_15px_rgba(66,48,28,0.025)] transition-all duration-300 hover:-translate-y-1 hover:border-[#F2B77E] hover:shadow-[0_15px_35px_rgba(91,61,31,0.09)]"
                                >
                                    <div className="absolute left-0 top-0 h-[3px] w-0 bg-[#F58213] transition-all duration-300 group-hover:w-full" />

                                    <div className="pointer-events-none absolute -right-12 -top-12 h-32 w-32 rounded-full bg-[#F58213]/[0.035] blur-2xl transition group-hover:bg-[#F58213]/[0.10]" />

                                    <div className="relative flex items-center justify-between">
                                        <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#F58213]/20 bg-[#FFF5EA] text-[#E87516] transition-all duration-300 group-hover:border-[#F58213] group-hover:bg-[#F58213] group-hover:text-white">
                                            <ServiceIcon name={service.icon} />
                                        </div>

                                        <span className="text-[10px] font-bold tracking-[0.14em] text-[#D6CEC4]">
                                            {String(index + 1).padStart(2, "0")}
                                        </span>
                                    </div>

                                    <div className="relative mt-4">
                                        <span className="inline-flex rounded-md bg-[#F8F3ED] px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.12em] text-[#A56B3A]">
                                            {getCategory(service)}
                                        </span>

                                        <h3 className="mt-2 text-[16px] font-bold leading-snug text-[#302923] transition-colors group-hover:text-[#D96B0B]">
                                            {service.name}
                                        </h3>

                                        {service.tagline && (
                                            <p className="mt-1 text-[11px] font-semibold leading-5 text-[#D77A2B]">
                                                {service.tagline}
                                            </p>
                                        )}

                                        {description && (
                                            <p className="mt-2 line-clamp-2 text-[11px] leading-[1.75] text-[#827A72]">
                                                {description}
                                            </p>
                                        )}
                                    </div>

                                    {features.length > 0 && (
                                        <div className="relative mt-4 border-t border-[#F0EBE5] pt-3">
                                            <p className="mb-3 text-[9px] font-bold uppercase tracking-[0.14em] text-[#51473E]">
                                                Key Features
                                            </p>

                                            <div className="space-y-2.5">
                                                {features.map((feature, featureIndex) => (
                                                    <div
                                                        key={feature._id || featureIndex}
                                                        className="flex items-start gap-2.5"
                                                    >
                                                        <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[#FFF0DF] text-[#E87516]">
                                                            <CheckIcon />
                                                        </span>

                                                        <div className="min-w-0">
                                                            <p className="text-[11px] font-semibold text-[#5B5047]">
                                                                {feature.title}
                                                            </p>

                                                            {feature.description && (
                                                                <p className="mt-0.5 line-clamp-1 text-[10px] leading-4 text-[#9A9086]">
                                                                    {feature.description}
                                                                </p>
                                                            )}
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    )}

                                    {technologies.length > 0 && (
                                        <div className="relative mt-4 border-t border-[#F0EBE5] pt-3">
                                            <p className="mb-2.5 text-[9px] font-bold uppercase tracking-[0.14em] text-[#51473E]">
                                                Technologies
                                            </p>

                                            <div className="flex flex-wrap gap-1.5">
                                                {technologies.map((technology, techIndex) => (
                                                    <span
                                                        key={`${technology}-${techIndex}`}
                                                        className="rounded-md border border-[#EDE5DB] bg-[#FAF8F5] px-2.5 py-1 text-[9px] font-medium text-[#776B60] transition-colors group-hover:border-[#F3D4B5]"
                                                    >
                                                        {technology}
                                                    </span>
                                                ))}
                                            </div>
                                        </div>
                                    )}

                                    <div className="relative mt-auto flex items-center justify-between gap-2 border-t border-[#F0EBE5] pt-4 mt-5">
                                        <Link
                                            href={getServiceLink(service)}
                                            className="group/link inline-flex items-center gap-1.5 text-[11px] font-bold text-[#443A32] transition-colors hover:text-[#E87516]"
                                        >
                                            View Details
                                            <span className="transition-transform group-hover/link:translate-x-1">
                                                <ArrowIcon />
                                            </span>
                                        </Link>

                                        <Link
                                            href={getCtaLink(service)}
                                            className="inline-flex items-center gap-1.5 rounded-lg bg-[#F58213] px-3.5 py-2 text-[10px] font-bold text-white shadow-sm transition-all hover:-translate-y-0.5 hover:bg-[#D96B0B] hover:shadow-md"
                                        >
                                            {service.ctaButtonText || "Get Started"}
                                            <ArrowIcon />
                                        </Link>
                                    </div>
                                </article>
                            );
                        })}
                    </div>
                )}

                {/* Bottom CTA */}
                <div className="mt-7 overflow-hidden rounded-xl border border-[#E9DFD3] bg-[#EFE6DA] px-5 py-5 sm:px-7">
                    <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
                        <div>
                            <div className="mb-1.5 flex items-center gap-2">
                                <span className="h-1.5 w-1.5 rounded-full bg-[#F58213]" />
                                <span className="text-[9px] font-bold uppercase tracking-[0.15em] text-[#B56B2B]">
                                    Let's Work Together
                                </span>
                            </div>

                            <h3 className="text-[16px] font-bold text-[#302923]">
                                Have a project in mind?
                            </h3>

                            <p className="mt-1 text-[11px] leading-5 text-[#82766A]">
                                Let's discuss how we can help your business grow.
                            </p>
                        </div>

                        <Link
                            href="/contact"
                            className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-[#292522] px-4 py-2.5 text-[11px] font-semibold text-white transition-all hover:-translate-y-0.5 hover:bg-[#E87516]"
                        >
                            Let's Talk
                            <ArrowIcon />
                        </Link>
                    </div>
                </div>
            </div>
        </section>
    );
}
