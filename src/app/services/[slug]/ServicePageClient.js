
"use client";

import Link from "next/link";
import { useState } from "react";

import {
    IconArrowLeft,
    IconArrowRight,
    IconArrowUpRight,
    IconCheck,
    IconChevronDown,
    IconCode,
    IconDeviceDesktop,
    IconDeviceMobile,
    IconPalette,
    IconRocket,
    IconShieldCheck,
    IconSparkles,
    IconTargetArrow,
    IconWorld,
    IconBulb,
    IconCircleCheck,
    IconClock,
    IconLayersIntersect,
    IconQuestionMark,
    IconStar,
    IconTrendingUp,
    IconDatabase,
    IconSettings,
    IconChartBar,
    IconSearch,
    IconLayout,
    IconBrush,
    IconLock,
    IconBolt,
    IconHeartHandshake,
    IconAward,
    IconMessageCircle,
    IconShoppingCart,
    IconCloud,
    IconBrandReact,
    IconBrandJavascript,
    IconBrandHtml5,
    IconBrandCss3,
    IconBrandWordpress,
    IconBrandLaravel,
    IconBrandNodejs,
    IconBrandFigma,
    IconBrandPhp,
} from "@tabler/icons-react";

import { getImageUrl } from "../../lib/services";

const featureIconMap = {
    IconStar,
    IconPalette,
    IconDeviceMobile,
    IconCode,
    IconShieldCheck,
    IconRocket,
    IconWorld,
    IconBulb,
    IconTargetArrow,
    IconCircleCheck,
    IconClock,
    IconLayersIntersect,
    IconTrendingUp,
    IconDatabase,
    IconSettings,
    IconDeviceDesktop,
    IconChartBar,
    IconSearch,
    IconLayout,
    IconBrush,
    IconLock,
    IconBolt,
    IconHeartHandshake,
    IconAward,
    IconMessageCircle,
    IconShoppingCart,
    IconCloud,
    IconBrandReact,
    IconBrandJavascript,
    IconBrandHtml5,
    IconBrandCss3,
    IconBrandWordpress,
    IconBrandLaravel,
    IconBrandNodejs,
    IconBrandFigma,
    IconBrandPhp,
};

const processIcons = [
    IconTargetArrow,
    IconBulb,
    IconLayersIntersect,
    IconCode,
    IconCheck,
    IconRocket,
];

function getValidLink(url, fallback = "/contact") {
    if (!url || typeof url !== "string") return fallback;

    const value = url.trim();

    if (
        value.startsWith("/") ||
        value.startsWith("https://") ||
        value.startsWith("http://") ||
        value.startsWith("mailto:") ||
        value.startsWith("tel:")
    ) {
        return value;
    }

    return fallback;
}

function getArray(value) {
    return Array.isArray(value) ? value : [];
}

function getFeatureIcon(iconName) {
    if (!iconName || typeof iconName !== "string") {
        return IconSparkles;
    }

    const normalizedName = iconName.trim().replace(/\s+/g, "");

    return featureIconMap[normalizedName] || IconSparkles;
}

function SectionLabel({ children, light = false }) {
    return (
        <div className="mb-3 flex items-center gap-2">
            <span className="h-[2px] w-7 rounded-full bg-[#FF6500]" />
            <span
                className={`text-[9px] font-bold uppercase tracking-[0.19em] ${
                    light ? "text-orange-300" : "text-[#E85D00]"
                }`}
            >
                {children}
            </span>
        </div>
    );
}

function SectionHeading({
    eyebrow,
    title,
    description,
    center = false,
    light = false,
}) {
    return (
        <div className={center ? "mx-auto max-w-2xl text-center" : "max-w-2xl"}>
            <div className={center ? "flex justify-center" : ""}>
                <SectionLabel light={light}>{eyebrow}</SectionLabel>
            </div>

            <h2
                className={`text-[25px] font-bold leading-[1.2] tracking-[-0.035em] sm:text-[32px] ${
                    light ? "text-white" : "text-[#191815]"
                }`}
            >
                {title}
            </h2>

            {description && (
                <p
                    className={`mt-3 text-[12px] leading-6 sm:text-[13px] ${
                        light ? "text-white/55" : "text-gray-500"
                    }`}
                >
                    {description}
                </p>
            )}
        </div>
    );
}

function NotFoundState() {
    return (
        <main className="flex min-h-[65vh] items-center justify-center bg-[#FCFBF9] px-5">
            <div className="max-w-sm text-center">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-xl bg-orange-50 text-[#FF6500]">
                    <IconQuestionMark size={26} />
                </div>

                <h1 className="mt-5 text-[25px] font-bold tracking-tight text-[#191815]">
                    Service Not Found
                </h1>

                <p className="mt-3 text-[12px] leading-6 text-gray-500">
                    The service you are looking for may have been removed or is
                    currently unavailable.
                </p>

                <Link
                    href="/services"
                    className="mt-6 inline-flex items-center gap-2 rounded-md bg-[#FF6500] px-5 py-3 text-[10px] font-bold text-white transition hover:bg-[#E85D00]"
                >
                    <IconArrowLeft size={15} />
                    Explore All Services
                </Link>
            </div>
        </main>
    );
}

export default function ServicePageClient({
    service,
    relatedServices = [],
}) {
    const [activeFaq, setActiveFaq] = useState(0);

    if (!service) {
        return <NotFoundState />;
    }

    const bannerImage = getImageUrl(
        service.bannerImage || service.image
    );

    const serviceImage = getImageUrl(
        service.image || service.bannerImage
    );

    const features = getArray(service.features);
    const benefits = getArray(service.benefits);
    const processes = getArray(service.process);
    const technologies = getArray(service.technologies);
    const faqs = getArray(service.faqs);

    const categoryName =
        service.categoryName ||
        service.categoryId?.name ||
        "Our Services";

    const description =
        service.description ||
        service.shortDescription ||
        service.tagline ||
        "Discover how our digital solutions can help your business grow.";

    const ctaTitle =
        service.ctaTitle ||
        "Ready to bring your next big idea to life?";

    const ctaDescription =
        service.ctaDescription ||
        "Tell us about your goals and let's create a digital solution that helps your business move forward.";

    const ctaButtonText = service.ctaButtonText || "Get Started";
    const ctaButtonUrl = getValidLink(service.ctaButtonUrl);

    const bannerAlt =
        service.bannerAlt || service.imageAlt || service.name;

    return (
        <main className="overflow-hidden bg-white text-[#191815]">
            {/* HERO */}
            <section className="relative overflow-hidden border-b border-orange-100/60 bg-[#FCFAF7]">
                <div className="pointer-events-none absolute -right-40 -top-40 h-[500px] w-[500px] rounded-full border border-orange-200/40" />
                <div className="pointer-events-none absolute -right-20 -top-20 h-[340px] w-[340px] rounded-full border border-orange-200/40" />
                <div className="pointer-events-none absolute right-0 top-0 h-[400px] w-[400px] rounded-full bg-orange-100/40 blur-[100px]" />

                <div className="relative mx-auto max-w-[1320px] px-5 pb-14 pt-6 sm:px-8 sm:pb-16 lg:px-12 lg:pb-20">
                    <div className="mb-10 flex flex-wrap items-center justify-between gap-4">
                        <Link
                            href="/services"
                            className="group inline-flex items-center gap-2 text-[10px] font-semibold text-gray-500 transition hover:text-[#FF6500]"
                        >
                            <IconArrowLeft
                                size={15}
                                className="transition group-hover:-translate-x-1"
                            />
                            Back to Services
                        </Link>

                        <div className="hidden items-center gap-2 text-[9px] font-semibold uppercase tracking-[0.13em] text-gray-400 sm:flex">
                            <Link href="/" className="transition hover:text-[#FF6500]">
                                Home
                            </Link>
                            <span>/</span>
                            <Link href="/services" className="transition hover:text-[#FF6500]">
                                Services
                            </Link>
                            <span>/</span>
                            <span className="max-w-[180px] truncate text-[#191815]">
                                {service.name}
                            </span>
                        </div>
                    </div>

                    <div className="grid items-center gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-14">
                        <div className="relative z-10">
                            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-orange-200/80 bg-white/90 px-3 py-1.5 shadow-sm shadow-orange-100/40">
                                <IconSparkles size={13} className="text-[#FF6500]" />
                                <span className="text-[9px] font-bold uppercase tracking-[0.15em] text-[#D95A0A]">
                                    {categoryName}
                                </span>
                            </div>

                            <h1 className="max-w-[680px] text-[34px] font-bold leading-[1.1] tracking-[-0.045em] text-[#191815] sm:text-[34px] lg:text-[40px]">
                                {service.name}
                                <span className="text-[#FF6500]">.</span>
                            </h1>

                            {service.tagline && (
                                <h2 className="mt-4 max-w-xl text-[14px] font-semibold leading-6 text-[#D95A0A] sm:text-[15px]">
                                    {service.tagline}
                                </h2>
                            )}

                            <p className="mt-4 max-w-[540px] text-[12px] leading-7 text-gray-600 sm:text-[13px]">
                                {service.shortDescription || description}
                            </p>

                            <div className="mt-7 flex flex-wrap items-center gap-3">
                                <Link
                                    href={ctaButtonUrl}
                                    className="group inline-flex items-center gap-3 rounded-md bg-[#FF6500] px-5 py-3.5 text-[10px] font-bold text-white shadow-lg shadow-orange-200/40 transition hover:-translate-y-0.5 hover:bg-[#E85D00]"
                                >
                                    {ctaButtonText}
                                    <IconArrowUpRight
                                        size={16}
                                        className="transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                                    />
                                </Link>

                                <Link
                                    href="/contact"
                                    className="inline-flex items-center gap-2 rounded-md border border-gray-200 bg-white px-5 py-3.5 text-[10px] font-bold text-[#191815] transition hover:border-orange-300 hover:text-[#FF6500]"
                                >
                                    Discuss Your Project
                                    <IconArrowRight size={14} />
                                </Link>
                            </div>

                            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-gray-200/80 pt-5">
                                {[
                                    "Business Focused",
                                    "Modern Technology",
                                    "Growth Oriented",
                                ].map((item) => (
                                    <div
                                        key={item}
                                        className="flex items-center gap-2 text-[9px] font-semibold text-gray-500"
                                    >
                                        <IconCircleCheck
                                            size={14}
                                            className="text-[#FF6500]"
                                        />
                                        {item}
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="relative mx-auto w-full max-w-[540px]">
                            <div className="absolute -inset-3 rounded-[24px] border border-orange-100/80" />

                            <div className="relative overflow-hidden rounded-xl border border-white bg-white p-1.5 shadow-[0_20px_65px_rgba(35,25,15,0.12)]">
                                {bannerImage ? (
                                    <img
                                        src={bannerImage}
                                        alt={bannerAlt}
                                        className="h-[250px] w-full rounded-lg object-cover sm:h-[340px]"
                                    />
                                ) : (
                                    <div className="flex h-[250px] items-center justify-center rounded-lg bg-gradient-to-br from-orange-50 via-[#FFF8F2] to-[#F4E9DF] sm:h-[340px]">
                                        <div className="flex h-24 w-24 items-center justify-center rounded-2xl border border-white bg-white text-[#FF6500] shadow-xl shadow-orange-100">
                                            <IconCode size={48} stroke={1.2} />
                                        </div>
                                    </div>
                                )}

                                <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between gap-3 rounded-lg border border-white/70 bg-white/95 p-3 shadow-lg backdrop-blur-md">
                                    <div className="min-w-0">
                                        <p className="text-[8px] font-bold uppercase tracking-[0.15em] text-[#FF6500]">
                                            GlobalTechNext
                                        </p>
                                        <p className="mt-1 truncate text-[11px] font-bold text-[#191815]">
                                            Technology meets innovation.
                                        </p>
                                    </div>

                                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-orange-50 text-[#FF6500]">
                                        <IconArrowUpRight size={17} />
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* OVERVIEW */}
            <section className="mx-auto max-w-[1320px] px-5 py-14 sm:px-8 lg:px-12 lg:py-20">
                <div className="grid items-center gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
                    <div>
                        <SectionHeading
                            eyebrow="About This Service"
                            title="Digital solutions built around your business."
                        />

                        <div className="mt-6 flex items-center gap-3">
                            <div className="h-[2px] w-10 rounded-full bg-[#FF6500]" />
                            <span className="text-[9px] font-bold uppercase tracking-[0.14em] text-gray-400">
                                Designed to deliver
                            </span>
                        </div>
                    </div>

                    <div>
                        <p className="text-[12px] leading-7 text-gray-600 sm:text-[13px]">
                            {description}
                        </p>

                        {serviceImage && (
                            <div className="group relative mt-6 overflow-hidden rounded-lg border border-gray-100 bg-gray-50">
                                <img
                                    src={serviceImage}
                                    alt={service.imageAlt || service.name}
                                    className="max-h-[300px] w-full object-cover transition duration-700 group-hover:scale-[1.02]"
                                />
                            </div>
                        )}

                        <Link
                            href="/contact"
                            className="mt-6 inline-flex items-center gap-2 text-[10px] font-bold text-[#FF6500] transition hover:gap-3"
                        >
                            Let's discuss your requirements
                            <IconArrowUpRight size={15} />
                        </Link>
                    </div>
                </div>
            </section>

            {/* FEATURES */}
            {features.length > 0 && (
                <section className="border-y border-gray-100 bg-[#FCFAF8] py-14 sm:py-16 lg:py-20">
                    <div className="mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-12">
                        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
                            <SectionHeading
                                eyebrow="Our Capabilities"
                                title={
                                    <>
                                        What we bring
                                        <span className="text-[#FF6500]"> to the table.</span>
                                    </>
                                }
                            />

                            <p className="max-w-[320px] text-[11px] leading-6 text-gray-500">
                                Explore the key capabilities and solutions included in this service.
                            </p>
                        </div>

                        <div className="mt-10 grid gap-x-9 sm:grid-cols-2 lg:grid-cols-3">
                            {features.map((feature, index) => {
                                const FeatureIcon = getFeatureIcon(feature.icon);

                                return (
                                    <div
                                        key={feature._id || index}
                                        className="group border-t border-gray-200 py-6"
                                    >
                                        <div className="flex items-start justify-between">
                                            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-white text-[#FF6500] shadow-sm ring-1 ring-gray-100 transition group-hover:bg-[#FF6500] group-hover:text-white">
                                                <FeatureIcon size={19} stroke={1.6} />
                                            </div>

                                            <span className="text-[10px] font-semibold tracking-wider text-gray-300">
                                                {String(index + 1).padStart(2, "0")}
                                            </span>
                                        </div>

                                        <h3 className="mt-5 text-[14px] font-bold tracking-tight text-[#191815]">
                                            {feature.title || `Feature ${index + 1}`}
                                        </h3>

                                        {feature.description && (
                                            <p className="mt-2 max-w-[330px] text-[11px] leading-6 text-gray-500">
                                                {feature.description}
                                            </p>
                                        )}

                                        <div className="mt-4 h-[2px] w-7 rounded-full bg-orange-200 transition-all group-hover:w-12 group-hover:bg-[#FF6500]" />
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </section>
            )}

            {/* BENEFITS */}
            {benefits.length > 0 && (
                <section className="mx-auto max-w-[1320px] px-5 py-14 sm:px-8 lg:px-12 lg:py-20">
                    <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
                        <div>
                            <SectionHeading
                                eyebrow="Business Benefits"
                                title={
                                    <>
                                        More value.
                                        <span className="text-[#FF6500]"> More possibilities.</span>
                                    </>
                                }
                                description="Discover how this service can create meaningful improvements for your business."
                            />
                        </div>

                        <div className="divide-y divide-gray-100 border-y border-gray-100">
                            {benefits.map((benefit, index) => (
                                <div
                                    key={benefit._id || index}
                                    className="group flex gap-4 py-5"
                                >
                                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-orange-50 text-[#FF6500] transition group-hover:bg-[#FF6500] group-hover:text-white">
                                        <IconCheck size={17} />
                                    </div>

                                    <div>
                                        <h3 className="text-[13px] font-bold text-[#191815]">
                                            {benefit.title || `Benefit ${index + 1}`}
                                        </h3>

                                        {benefit.description && (
                                            <p className="mt-2 text-[11px] leading-6 text-gray-500">
                                                {benefit.description}
                                            </p>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>
            )}

            {/* PROCESS */}
            {processes.length > 0 && (
                <section className="bg-[#FCFAF8] py-14 sm:py-16 lg:py-20">
                    <div className="mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-12">
                        <SectionHeading
                            eyebrow="Our Working Process"
                            title={
                                <>
                                    From idea to
                                    <span className="text-[#FF6500]"> execution.</span>
                                </>
                            }
                            description="A clear and structured approach to transforming your requirements into meaningful digital solutions."
                            center
                        />

                        <div className="mt-11 grid gap-7 sm:grid-cols-2 lg:grid-cols-4">
                            {processes.map((step, index) => {
                                const ProcessIcon =
                                    processIcons[index % processIcons.length];

                                return (
                                    <div
                                        key={step._id || index}
                                        className="relative border-t border-gray-200 pt-6"
                                    >
                                        <div className="flex items-center justify-between">
                                            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-white text-[#FF6500] shadow-sm ring-1 ring-gray-100">
                                                <ProcessIcon size={19} />
                                            </div>

                                            <span className="text-[9px] font-bold tracking-widest text-gray-300">
                                                STEP {String(index + 1).padStart(2, "0")}
                                            </span>
                                        </div>

                                        <h3 className="mt-5 text-[13px] font-bold text-[#191815]">
                                            {step.title || `Step ${index + 1}`}
                                        </h3>

                                        {step.description && (
                                            <p className="mt-2 text-[11px] leading-6 text-gray-500">
                                                {step.description}
                                            </p>
                                        )}

                                        {step.duration && (
                                            <div className="mt-4 inline-flex items-center gap-2 rounded-full bg-white px-3 py-1.5 text-[9px] font-semibold text-gray-500 ring-1 ring-gray-100">
                                                <IconClock size={13} className="text-[#FF6500]" />
                                                {step.duration}
                                            </div>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </section>
            )}

            {/* TECHNOLOGIES */}
            {technologies.length > 0 && (
                <section className="mx-auto max-w-[1320px] px-5 py-14 sm:px-8 lg:px-12 lg:py-16">
                    <div className="flex flex-col justify-between gap-7 lg:flex-row lg:items-center">
                        <div className="max-w-xl">
                            <SectionHeading
                                eyebrow="Technologies We Use"
                                title={
                                    <>
                                        Powered by modern
                                        <span className="text-[#FF6500]"> technology.</span>
                                    </>
                                }
                                description="We work with reliable and modern technologies to build scalable, secure and high-performance digital solutions."
                            />
                        </div>

                        <div className="flex flex-wrap gap-2.5 lg:max-w-[550px] lg:justify-end">
                            {technologies.map((technology, index) => (
                                <div
                                    key={`${technology}-${index}`}
                                    className="inline-flex items-center gap-2 rounded-md border border-gray-200 bg-white px-4 py-2.5 text-[10px] font-bold text-[#333] transition hover:border-orange-200 hover:bg-orange-50"
                                >
                                    <IconCode size={14} className="text-[#FF6500]" />
                                    {technology}
                                </div>
                            ))}
                        </div>
                    </div>
                </section>
            )}

            {/* FAQ */}
            {faqs.length > 0 && (
                <section className="border-y border-gray-100 bg-[#FCFAF8] py-14 sm:py-16 lg:py-20">
                    <div className="mx-auto grid max-w-[1320px] gap-10 px-5 sm:px-8 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16 lg:px-12">
                        <div>
                            <SectionHeading
                                eyebrow="Frequently Asked Questions"
                                title={
                                    <>
                                        Questions?
                                        <span className="text-[#FF6500]"> We've got answers.</span>
                                    </>
                                }
                                description={`Find answers to common questions about our ${service.name.toLowerCase()} service.`}
                            />

                            <Link
                                href="/contact"
                                className="mt-6 inline-flex items-center gap-2 text-[10px] font-bold text-[#FF6500]"
                            >
                                Have another question?
                                <IconArrowUpRight size={15} />
                            </Link>
                        </div>

                        <div className="divide-y divide-gray-200 border-y border-gray-200">
                            {faqs.map((faq, index) => (
                                <div key={faq._id || index} className="py-4">
                                    <button
                                        type="button"
                                        onClick={() =>
                                            setActiveFaq(
                                                activeFaq === index ? -1 : index
                                            )
                                        }
                                        className="flex w-full items-center justify-between gap-4 text-left"
                                    >
                                        <span className="text-[12px] font-bold leading-6 text-[#191815]">
                                            {faq.question || faq.title || faq.q}
                                        </span>

                                        <span
                                            className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full transition ${
                                                activeFaq === index
                                                    ? "bg-[#FF6500] text-white"
                                                    : "bg-white text-gray-500"
                                            }`}
                                        >
                                            <IconChevronDown
                                                size={15}
                                                className={`transition-transform ${
                                                    activeFaq === index ? "rotate-180" : ""
                                                }`}
                                            />
                                        </span>
                                    </button>

                                    {activeFaq === index && (
                                        <p className="mt-3 max-w-2xl pr-9 text-[11px] leading-6 text-gray-500">
                                            {faq.answer || faq.description || faq.a}
                                        </p>
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>
                </section>
            )}

            {/* RELATED SERVICES */}
            {relatedServices.length > 0 && (
                <section className="mx-auto max-w-[1320px] px-5 py-14 sm:px-8 lg:px-12 lg:py-20">
                    <div className="flex flex-wrap items-end justify-between gap-5">
                        <SectionHeading
                            eyebrow="Explore More"
                            title={
                                <>
                                    More ways we can
                                    <span className="text-[#FF6500]"> help.</span>
                                </>
                            }
                        />

                        <Link
                            href="/services"
                            className="group inline-flex items-center gap-2 text-[10px] font-bold text-[#FF6500]"
                        >
                            View all services
                            <IconArrowUpRight
                                size={15}
                                className="transition group-hover:translate-x-1 group-hover:-translate-y-1"
                            />
                        </Link>
                    </div>

                    <div className="mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        {relatedServices.map((item) => (
                            <Link
                                key={item._id || item.slug}
                                href={`/services/${item.slug}`}
                                className="group relative overflow-hidden rounded-lg border border-gray-100 bg-white p-5 transition duration-300 hover:-translate-y-1 hover:border-orange-200 hover:shadow-xl hover:shadow-orange-100/40"
                            >
                                <div className="flex items-center justify-between">
                                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-orange-50 text-[#FF6500] transition group-hover:bg-[#FF6500] group-hover:text-white">
                                        <IconCode size={19} />
                                    </div>

                                    <IconArrowUpRight
                                        size={18}
                                        className="text-gray-300 transition group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-[#FF6500]"
                                    />
                                </div>

                                <h3 className="mt-6 text-[14px] font-bold text-[#191815]">
                                    {item.name}
                                </h3>

                                <p className="mt-2 line-clamp-3 text-[11px] leading-6 text-gray-500">
                                    {item.shortDescription ||
                                        item.tagline ||
                                        item.description}
                                </p>

                                <div className="mt-5 flex items-center gap-2 text-[9px] font-bold text-[#FF6500]">
                                    Explore Service
                                    <IconArrowRight size={14} />
                                </div>
                            </Link>
                        ))}
                    </div>
                </section>
            )}

            {/* FINAL CTA */}
            <section className="relative overflow-hidden bg-[#191815]">
                <div className="pointer-events-none absolute -right-20 -top-40 h-[400px] w-[400px] rounded-full border border-white/[0.07]" />
                <div className="pointer-events-none absolute -right-5 -top-24 h-[270px] w-[270px] rounded-full border border-white/[0.07]" />
                <div className="pointer-events-none absolute -bottom-40 left-1/4 h-[320px] w-[320px] rounded-full bg-[#FF6500]/10 blur-[100px]" />

                <div className="relative mx-auto flex max-w-[1320px] flex-col items-start justify-between gap-8 px-5 py-14 sm:px-8 lg:flex-row lg:items-center lg:px-12 lg:py-16">
                    <div className="max-w-2xl">
                        <div className="mb-4 inline-flex items-center gap-2 text-[9px] font-bold uppercase tracking-[0.19em] text-[#FF8A45]">
                            <IconSparkles size={14} />
                            Let's Build Something Great
                        </div>

                        <h2 className="text-[27px] font-bold leading-[1.2] tracking-[-0.035em] text-white sm:text-[36px]">
                            {ctaTitle}
                        </h2>

                        <p className="mt-4 max-w-xl text-[11px] leading-6 text-gray-400 sm:text-[12px]">
                            {ctaDescription}
                        </p>
                    </div>

                    <div className="flex shrink-0 flex-wrap gap-2.5">
                        <Link
                            href={ctaButtonUrl}
                            className="group inline-flex items-center gap-3 rounded-md bg-[#FF6500] px-6 py-3.5 text-[10px] font-bold text-white transition hover:bg-[#E85D00]"
                        >
                            {ctaButtonText}
                            <IconArrowUpRight
                                size={16}
                                className="transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                            />
                        </Link>

                        <Link
                            href="/services"
                            className="inline-flex items-center gap-2 rounded-md border border-white/20 px-5 py-3.5 text-[10px] font-bold text-white transition hover:border-white/50 hover:bg-white/5"
                        >
                            Our Services
                        </Link>
                    </div>
                </div>
            </section>
        </main>
    );
}
