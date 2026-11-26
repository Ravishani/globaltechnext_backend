
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

const API_URL =
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

const NEWSLETTER_API =
    process.env.NEXT_PUBLIC_NEWSLETTER_API_URL ||
    `${API_URL}/api/newsletter/subscribe`;

const iconPaths = {
    Arrow: <><path d="M5 12h14M13 6l6 6-6 6" /></>,
    ArrowUpRight: <><path d="M7 17 17 7M7 7h10v10" /></>,
    Mail: <><rect x="2" y="4" width="20" height="16" rx="2" /><path d="m22 7-10 6L2 7" /></>,
    Phone: <><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.8 19.8 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.12 4.2 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.12.96.36 1.9.7 2.8a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.9.34 1.84.58 2.8.7a2 2 0 0 1 1.73 2.03Z" /></>,
    Map: <><path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" /><circle cx="12" cy="10" r="2.5" /></>,
    Facebook: <><path d="M15 21v-8h3l.5-4H15V7c0-1.2.4-2 2-2h2V1.4A25 25 0 0 0 16 1c-3 0-5 1.8-5 5v3H8v4h3v8Z" /></>,
    Instagram: <><rect x="2" y="2" width="20" height="20" rx="5" /><circle cx="12" cy="12" r="4" /><path d="M17.5 6.5h.01" /></>,
    Linkedin: <><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-7a6 6 0 0 1 6-6ZM2 9h4v12H2z" /><circle cx="4" cy="4" r="2" /></>,
    Youtube: <><rect x="2" y="4" width="20" height="16" rx="4" /><path d="m10 9 5 3-5 3z" /></>,
    Check: <><path d="m5 12 4 4L19 6" /></>,
};

function Icon({ name, className = "h-4 w-4" }) {
    return (
        <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
            className={className}
            aria-hidden="true"
        >
            {iconPaths[name] || iconPaths.Arrow}
        </svg>
    );
}

const quickLinks = [
    { name: "Home", href: "/" },
    { name: "About Us", href: "/about" },
    { name: "Our Services", href: "/services" },
    { name: "Industries", href: "/industries" },
    { name: "Products", href: "/products" },
    { name: "Contact Us", href: "/contact" },
];

function getSocialUrl(value) {
    if (!value || typeof value !== "string") return "";

    let url = value.trim();

    const markdownMatch = url.match(/\]\((https?:\/\/[^)]+)\)/);

    if (markdownMatch) {
        url = markdownMatch[1];
    } else {
        url = url.replace(/^\[/, "").replace(/\]$/, "");
    }

    return /^https?:\/\//i.test(url) ? url : "";
}

function getImageUrl(value) {
    if (!value || typeof value !== "string") return "";

    if (/^https?:\/\//i.test(value)) return value;

    return `${API_URL}${value.startsWith("/") ? "" : "/"}${value}`;
}

function getPhoneHref(value) {
    return String(value || "").replace(/[^\d+]/g, "");
}

function isValidPhone(value) {
    const digits = String(value || "").replace(/\D/g, "");
    return digits.length >= 7;
}

function FooterLink({ href, children }) {
    return (
        <Link
            href={href}
            className="group flex w-fit items-center gap-2.5 text-[12px] text-[#85838A] transition-all duration-300 hover:translate-x-1 hover:text-white"
        >
            <span className="h-1 w-1 shrink-0 rounded-full bg-white/25 transition-colors group-hover:bg-[#FF6500]" />
            {children}
        </Link>
    );
}

function SectionHeading({ children }) {
    return (
        <div className="mb-6">
            <div className="flex items-center gap-3">
                <span className="h-[2px] w-6 rounded-full bg-[#FF6500]" />
                <h3 className="text-[11px] font-bold uppercase tracking-[2px] text-white">
                    {children}
                </h3>
            </div>
        </div>
    );
}

export default function Footer() {
    const [settings, setSettings] = useState({});
    const [services, setServices] = useState([]);
    const [loading, setLoading] = useState(true);
    const [logoError, setLogoError] = useState(false);

    const [newsletterEmail, setNewsletterEmail] = useState("");
    const [newsletterLoading, setNewsletterLoading] = useState(false);
    const [newsletterMessage, setNewsletterMessage] = useState("");
    const [newsletterSuccess, setNewsletterSuccess] = useState(false);

    useEffect(() => {
        const controller = new AbortController();

        const fetchFooterData = async () => {
            try {
                const [settingsResponse, servicesResponse] =
                    await Promise.all([
                        fetch(`${API_URL}/api/site-settings/public`, {
                            method: "GET",
                            headers: { Accept: "application/json" },
                            signal: controller.signal,
                            cache: "no-store",
                        }),
                        fetch(`${API_URL}/api/services`, {
                            method: "GET",
                            headers: { Accept: "application/json" },
                            signal: controller.signal,
                            cache: "no-store",
                        }),
                    ]);

                if (settingsResponse.ok) {
                    const result = await settingsResponse.json();

                    if (result.settings) {
                        setSettings(result.settings);
                    }
                }

                if (servicesResponse.ok) {
                    const result = await servicesResponse.json();

                    const serviceData = Array.isArray(result)
                        ? result
                        : result.services || result.data || [];

                    if (Array.isArray(serviceData)) {
                        setServices(
                            serviceData
                                .filter(
                                    (service) =>
                                        service &&
                                        service.status !== false &&
                                        service.status !== "inactive"
                                )
                                .sort(
                                    (a, b) =>
                                        Number(a.sortOrder || 0) -
                                        Number(b.sortOrder || 0)
                                )
                                .slice(0, 6)
                        );
                    }
                }
            } catch (error) {
                if (error.name !== "AbortError") {
                    console.error("Footer loading error:", error);
                }
            } finally {
                if (!controller.signal.aborted) {
                    setLoading(false);
                }
            }
        };

        fetchFooterData();

        return () => controller.abort();
    }, []);

    const handleNewsletterSubmit = async (event) => {
        event.preventDefault();

        const email = newsletterEmail.trim();

        if (!email) return;

        setNewsletterLoading(true);
        setNewsletterMessage("");
        setNewsletterSuccess(false);

        try {
            const response = await fetch(NEWSLETTER_API, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Accept: "application/json",
                },
                body: JSON.stringify({ email }),
            });

            const result = await response.json();

            if (!response.ok || result.success === false) {
                throw new Error(
                    result.message || "Unable to subscribe. Please try again."
                );
            }

            setNewsletterSuccess(true);
            setNewsletterMessage(
                result.message || "Thank you! You have successfully subscribed."
            );
            setNewsletterEmail("");
        } catch (error) {
            setNewsletterSuccess(false);
            setNewsletterMessage(
                error.message || "Something went wrong. Please try again."
            );
        } finally {
            setNewsletterLoading(false);
        }
    };

    const siteName = settings.siteName || "GlobalTechNext";
    const tagline = settings.tagline || "Smart Digital Payment Solutions";

    const description =
        settings.footerDescription ||
        settings.aboutDescription ||
        "We create innovative digital experiences and smart technology solutions that help businesses grow, connect and move forward.";

    const logo = getImageUrl(settings.logo);

    const emailAddress = settings.email || "info@globaltechnext.com";
    const phone = isValidPhone(settings.phone) ? settings.phone : "";
    const alternatePhone = isValidPhone(settings.alternatePhone)
        ? settings.alternatePhone
        : "";

    const fullAddress = [
        settings.address,
        settings.city,
        settings.state,
        settings.postalCode,
        settings.country,
    ]
        .filter((value) => value && String(value).trim())
        .join(", ");

    const socialLinks = [
        {
            name: "Facebook",
            icon: "Facebook",
            url: getSocialUrl(settings.facebook),
        },
        {
            name: "Instagram",
            icon: "Instagram",
            url: getSocialUrl(settings.instagram),
        },
        {
            name: "LinkedIn",
            icon: "Linkedin",
            url: getSocialUrl(settings.linkedin),
        },
        {
            name: "YouTube",
            icon: "Youtube",
            url: getSocialUrl(settings.youtube),
        },
    ].filter((item) => item.url);

    return (
        <footer className="relative isolate overflow-hidden bg-[#090B10] text-white">

            <div className="pointer-events-none absolute -left-40 top-20 h-80 w-80 rounded-full bg-[#FF6500]/[0.055] blur-[120px]" />
            <div className="pointer-events-none absolute -right-40 bottom-0 h-96 w-96 rounded-full bg-[#FF6500]/[0.04] blur-[130px]" />

            <div className="relative mx-auto max-w-[1320px] px-5 sm:px-7 lg:px-8">

                {/* FOOTER MAIN */}

                <div className="grid grid-cols-1 gap-10 border-b border-white/[0.08] py-12 sm:grid-cols-2 lg:grid-cols-12 lg:gap-10 lg:py-16">

                    {/* BRAND */}

                    <div className="lg:col-span-3">

                        <Link href="/" className="inline-flex items-center">
                            {logo && !logoError ? (
                                <img
                                    src={logo}
                                    alt={siteName}
                                    onError={() => setLogoError(true)}
                                    className="h-11 max-w-[210px] object-contain object-left rounded-[2px]"
                                />
                            ) : (
                                <span className="text-[25px] font-extrabold tracking-tight text-white">
                                    {siteName}
                                    <span className="text-[#FF6500]">.</span>
                                </span>
                            )}
                        </Link>

                        <p className="mt-4 text-[10px] font-bold uppercase tracking-[0.17em] text-[#FF6500]">
                            {tagline}
                        </p>

                        <p className="mt-4 max-w-[300px] text-[12px] leading-[1.9] text-[#85838A]">
                            {description}
                        </p>

                        {socialLinks.length > 0 && (
                            <div className="mt-7">
                                <p className="mb-3 text-[10px] font-semibold uppercase tracking-[1.5px] text-white/40">
                                    Follow Our Journey
                                </p>

                                <div className="flex flex-wrap gap-2">
                                    {socialLinks.map((item) => (
                                        <a
                                            key={item.name}
                                            href={item.url}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            aria-label={item.name}
                                            className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/[0.09] bg-white/[0.025] text-white/55 transition-all duration-300 hover:-translate-y-1 hover:border-[#FF6500] hover:bg-[#FF6500] hover:text-white"
                                        >
                                            <Icon name={item.icon} className="h-4 w-4" />
                                        </a>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>

                    {/* QUICK LINKS */}

                    <div className="lg:col-span-2">
                        <SectionHeading>Quick Links</SectionHeading>

                        <ul className="space-y-[17px]">
                            {quickLinks.map((item) => (
                                <li key={item.name}>
                                    <FooterLink href={item.href}>
                                        {item.name}
                                    </FooterLink>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* SERVICES */}

                    <div className="lg:col-span-3">
                        <SectionHeading>Our Services</SectionHeading>

                        <ul className="space-y-[17px]">
                            {loading ? (
                                [1, 2, 3, 4, 5].map((item) => (
                                    <li
                                        key={item}
                                        className="h-3 w-32 animate-pulse rounded bg-white/10"
                                    />
                                ))
                            ) : services.length > 0 ? (
                                services.map((service, index) => (
                                    <li key={service._id || service.id || index}>
                                        <FooterLink
                                            href={
                                                service.slug
                                                    ? `/services/${service.slug}`
                                                    : "/services"
                                            }
                                        >
                                            {service.name}
                                        </FooterLink>
                                    </li>
                                ))
                            ) : (
                                <li>
                                    <FooterLink href="/services">
                                        Explore Our Services
                                    </FooterLink>
                                </li>
                            )}
                        </ul>

                        <Link
                            href="/services"
                            className="group mt-6 inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-[1.2px] text-[#FF6500] transition-colors hover:text-[#FF8A36]"
                        >
                            View All Services
                            <Icon
                                name="Arrow"
                                className="h-3 w-3 transition-transform duration-300 group-hover:translate-x-1"
                            />
                        </Link>
                    </div>

                    {/* NEWSLETTER & CONTACT */}

                    <div className="lg:col-span-4">

                        <SectionHeading>Newsletter</SectionHeading>

                        <p className="max-w-[370px] text-[12px] leading-[1.9] text-[#85838A]">
                            Subscribe to receive useful insights, digital trends,
                            technology updates and ideas from our team.
                        </p>

                        <form
                            onSubmit={handleNewsletterSubmit}
                            className="mt-5 flex h-[50px] w-full items-center rounded-full border border-white/[0.1] bg-white/[0.035] p-1 transition-all duration-300 focus-within:border-[#FF6500]/60 focus-within:bg-white/[0.055] focus-within:shadow-[0_0_25px_rgba(255,101,0,0.08)]"
                        >
                            <Icon
                                name="Mail"
                                className="ml-3 h-[15px] w-[15px] shrink-0 text-[#77716A]"
                            />

                            <input
                                type="email"
                                name="email"
                                required
                                autoComplete="email"
                                value={newsletterEmail}
                                onChange={(event) => {
                                    setNewsletterEmail(event.target.value);
                                    setNewsletterMessage("");
                                }}
                                placeholder="Enter your email address"
                                disabled={newsletterLoading}
                                className="h-[42px] min-w-0 flex-1 bg-transparent px-3 text-[12px] text-white outline-none placeholder:text-[#66636B] disabled:opacity-50"
                            />

                            <button
                                type="submit"
                                aria-label="Subscribe to newsletter"
                                disabled={newsletterLoading}
                                className="group flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded-full bg-[#FF6500] text-white transition-all duration-300 hover:bg-[#FF7B20] disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                {newsletterLoading ? (
                                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                                ) : (
                                    <Icon
                                        name="ArrowUpRight"
                                        className="h-[16px] w-[16px] transition-transform duration-300 group-hover:rotate-45"
                                    />
                                )}
                            </button>
                        </form>

                        {newsletterMessage && (
                            <p
                                className={`mt-3 text-[11px] ${
                                    newsletterSuccess
                                        ? "text-green-400"
                                        : "text-red-400"
                                }`}
                                role="status"
                            >
                                {newsletterSuccess && (
                                    <Icon name="Check" className="mr-1 inline h-3.5 w-3.5" />
                                )}
                                {newsletterMessage}
                            </p>
                        )}

                        {/* CONTACT DETAILS */}

                        <div className="mt-7 border-t border-white/[0.08] pt-5">

                            <p className="mb-4 text-[10px] font-semibold uppercase tracking-[1.5px] text-white/40">
                                Get In Touch
                            </p>

                            <div className="space-y-3.5">

                                {emailAddress && (
                                    <a
                                        href={`mailto:${emailAddress}`}
                                        className="group flex items-center gap-3 text-[12px] text-[#85838A] transition-colors hover:text-white"
                                    >
                                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/[0.045] text-[#FF6500] transition-colors group-hover:bg-[#FF6500]/10">
                                            <Icon name="Mail" className="h-[14px] w-[14px]" />
                                        </span>
                                        <span className="min-w-0 truncate">
                                            {emailAddress}
                                        </span>
                                    </a>
                                )}

                                {phone && (
                                    <a
                                        href={`tel:${getPhoneHref(phone)}`}
                                        className="group flex items-center gap-3 text-[12px] text-[#85838A] transition-colors hover:text-white"
                                    >
                                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/[0.045] text-[#FF6500] transition-colors group-hover:bg-[#FF6500]/10">
                                            <Icon name="Phone" className="h-[14px] w-[14px]" />
                                        </span>
                                        <span>{phone}</span>
                                    </a>
                                )}

                                {alternatePhone && (
                                    <a
                                        href={`tel:${getPhoneHref(alternatePhone)}`}
                                        className="group flex items-center gap-3 text-[12px] text-[#85838A] transition-colors hover:text-white"
                                    >
                                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/[0.045] text-[#FF6500] transition-colors group-hover:bg-[#FF6500]/10">
                                            <Icon name="Phone" className="h-[14px] w-[14px]" />
                                        </span>
                                        <span>{alternatePhone}</span>
                                    </a>
                                )}

                                {fullAddress && (
                                    <div className="flex items-start gap-3 text-[12px] text-[#85838A]">
                                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/[0.045] text-[#FF6500]">
                                            <Icon name="Map" className="h-[14px] w-[14px]" />
                                        </span>
                                        <span className="min-w-0 pt-1 leading-[1.7]">
                                            {fullAddress}
                                        </span>
                                    </div>
                                )}

                            </div>
                        </div>
                    </div>
                </div>

                {/* BOTTOM FOOTER */}

                <div className="flex flex-col justify-between gap-4 py-6 sm:flex-row sm:items-center">

                    <p className="text-[10px] leading-5 text-white/35">
                        © {"2026 "}
                        <span className="font-semibold text-white/65">
                            {siteName}
                        </span>
                        . All rights reserved.
                    </p>

                    <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
                        <Link
                            href="/privacy-policy"
                            className="text-[10px] text-white/40 transition-colors hover:text-[#FF6500]"
                        >
                            Privacy Policy
                        </Link>

                        <Link
                            href="/terms-and-conditions"
                            className="text-[10px] text-white/40 transition-colors hover:text-[#FF6500]"
                        >
                            Terms & Conditions
                        </Link>

                        <Link
                            href="/contact"
                            className="text-[10px] text-white/40 transition-colors hover:text-[#FF6500]"
                        >
                            Support
                        </Link>
                    </div>

                </div>
            </div>
        </footer>
    );
}
