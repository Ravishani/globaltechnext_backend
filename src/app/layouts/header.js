
"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { usePathname } from "next/navigation";

import {
    IconArrowLeft,
    IconArrowUpRight,
    IconChevronDown,
    IconChevronRight,
    IconCode,
    IconDeviceMobile,
    IconReceipt,
    IconCreditCard,
    IconPhone,
    IconMail,
    IconBrandInstagram,
    IconBrandFacebook,
    IconBrandLinkedin,
    IconBrandYoutube,
    IconBrandX,
    IconHome,
    IconInfoCircle,
    IconBriefcase,
    IconBuildingFactory2,
    IconPackage,
    IconPhoneCall,
    IconSparkles,
    IconWorld,
    IconCircleCheck,
    IconMenu2,
    IconX,
    IconGlobe,
    IconDatabase,
    IconPalette,
    IconShieldCheck,
    IconCloud,
    IconServer,
    IconShoppingCart,
    IconDeviceDesktop,
    IconChartBar,
    IconSettings,
} from "@tabler/icons-react";

const API_URL = (
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"
).replace(/\/+$/, "");

const iconMap = {
    code: IconCode,
    "device-mobile": IconDeviceMobile,
    mobile: IconDeviceMobile,
    receipt: IconReceipt,
    creditcard: IconCreditCard,
    "credit-card": IconCreditCard,
    globe: IconGlobe,
    world: IconWorld,
    database: IconDatabase,
    palette: IconPalette,
    shield: IconShieldCheck,
    cloud: IconCloud,
    server: IconServer,
    shoppingcart: IconShoppingCart,
    "shopping-cart": IconShoppingCart,
    desktop: IconDeviceDesktop,
    chart: IconChartBar,
    settings: IconSettings,
    briefcase: IconBriefcase,
    phone: IconPhoneCall,
    default: IconCode,
};

const staticNavigation = [
    {
        title: "Home",
        href: "/",
        icon: IconHome,
    },
    {
        title: "About Us",
        href: "/about",
        icon: IconInfoCircle,
    },
    {
        title: "Services",
        href: "/services",
        icon: IconBriefcase,
        hasDropdown: true,
    },
    {
        title: "Industries",
        href: "/industries",
        icon: IconBuildingFactory2,
    },
    {
        title: "Products",
        href: "/products",
        icon: IconPackage,
    },
    {
        title: "Contact",
        href: "/contact",
        icon: IconPhoneCall,
    },
];

const defaultSettings = {
    siteName: "GlobalTechNext",
    logo: "/logo.webp",
    email: "",
    phone: "",
    facebook: "",
    instagram: "",
    linkedin: "",
    youtube: "",
    twitter: "",
    x: "",
};

function getImageUrl(image) {
    if (!image || typeof image !== "string") return "";

    if (/^(https?:\/\/|data:)/i.test(image)) {
        return image;
    }

    return `${API_URL}/${image.replace(/^\/+/, "")}`;
}

function getServiceIcon(icon) {
    if (!icon) return IconCode;

    const key = String(icon)
        .trim()
        .toLowerCase()
        .replace(/^icon-/, "")
        .replace(/^icon/, "")
        .replace(/[_\s]/g, "-");

    return iconMap[key] || IconCode;
}

function getServiceUrl(service) {
    if (service.href) return service.href;

    if (service.slug) {
        return `/services/${service.slug}`;
    }

    return "/services";
}

function isPathActive(pathname, href) {
    return (
        pathname === href ||
        (href !== "/" && pathname.startsWith(`${href}/`))
    );
}

function getSocialLinks(settings) {
    return [
        {
            label: "Instagram",
            href: settings?.instagram,
            icon: IconBrandInstagram,
        },
        {
            label: "Facebook",
            href: settings?.facebook,
            icon: IconBrandFacebook,
        },
        {
            label: "LinkedIn",
            href: settings?.linkedin,
            icon: IconBrandLinkedin,
        },
        {
            label: "YouTube",
            href: settings?.youtube,
            icon: IconBrandYoutube,
        },
        {
            label: "X",
            href: settings?.twitter || settings?.x,
            icon: IconBrandX,
        },
    ].filter((item) => item.href);
}

function normalizeSocialUrl(url) {
    if (!url) return "#";

    if (/^https?:\/\//i.test(url)) return url;

    return `https://${url}`;
}

function SocialLinks({ settings, mobile = false }) {
    const links = getSocialLinks(settings);

    if (!links.length) return null;

    return (
        <div className={`flex items-center ${mobile ? "gap-2" : "gap-2.5"}`}>
            {links.map((item) => {
                const Icon = item.icon;

                return (
                    <a
                        key={item.label}
                        href={normalizeSocialUrl(item.href)}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={item.label}
                        title={item.label}
                        className={`group relative flex h-9 w-9 shrink-0 items-center justify-center transition-all duration-300 ${
                            mobile
                                ? "rounded-full border border-[#E8E1D7] bg-white text-[#70695F] shadow-sm hover:-translate-y-0.5 hover:border-[#FF7200] hover:bg-[#FF7200] hover:text-white"
                                : "border-r border-white/15 text-white/60 hover:bg-white/[0.06] hover:text-[#FF7200]"
                        }`}
                    >
                        <Icon
                            size={mobile ? 16 : 17}
                            stroke={1.7}
                            className="transition-transform duration-300 group-hover:scale-110"
                        />

                        {!mobile && (
                            <span className="absolute bottom-1.5 left-1/2 h-[2px] w-0 -translate-x-1/2 rounded-full bg-[#FF7200] transition-all duration-300 group-hover:w-4" />
                        )}
                    </a>
                );
            })}
        </div>
    );
}

function ActionButton({ href = "/contact", children = "Let's Talk" }) {
    return (
        <Link
            href={href}
            className="group inline-flex min-h-[45px] items-center justify-between gap-5 rounded-full bg-[#191815] py-1 pl-5 pr-1 text-[11px] font-bold text-white transition-all duration-300 hover:bg-[#FF7200]"
        >
            <span>{children}</span>

            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#FF7200] text-white transition-all duration-300 group-hover:rotate-45 group-hover:bg-white group-hover:text-[#FF7200]">
                <IconArrowUpRight size={18} stroke={2} />
            </span>
        </Link>
    );
}

function DesktopNavLink({ item, pathname, services }) {
    const [open, setOpen] = useState(false);
    const closeTimer = useRef(null);

    const active = isPathActive(pathname, item.href);

    const clearCloseTimer = () => {
        if (closeTimer.current) {
            clearTimeout(closeTimer.current);
            closeTimer.current = null;
        }
    };

    const scheduleClose = () => {
        clearCloseTimer();

        closeTimer.current = setTimeout(() => {
            setOpen(false);
        }, 160);
    };

    useEffect(() => {
        return () => {
            if (closeTimer.current) {
                clearTimeout(closeTimer.current);
            }
        };
    }, []);

    if (!item.hasDropdown) {
        return (
            <Link
                href={item.href}
                className={`relative flex h-full items-center text-[13px] font-bold transition-colors duration-200 ${
                    active
                        ? "text-[#FF7200]"
                        : "text-[#292720] hover:text-[#FF7200]"
                }`}
            >
                {item.title}

                {active && (
                    <span className="absolute bottom-0 left-0 h-[2px] w-full rounded-full bg-[#FF7200]" />
                )}
            </Link>
        );
    }

    return (
        <div
            className="relative flex h-full items-center"
            onMouseEnter={() => {
                clearCloseTimer();
                setOpen(true);
            }}
            onMouseLeave={scheduleClose}
        >
            <Link
                href={item.href}
                onClick={() => setOpen(false)}
                className={`relative flex h-full items-center gap-1.5 text-[13px] font-bold transition-colors duration-200 ${
                    active || open
                        ? "text-[#FF7200]"
                        : "text-[#292720] hover:text-[#FF7200]"
                }`}
            >
                {item.title}

                <IconChevronDown
                    size={13}
                    stroke={2}
                    className={`transition-transform duration-300 ${
                        open ? "rotate-180" : ""
                    }`}
                />

                {(active || open) && (
                    <span className="absolute bottom-0 left-0 h-[2px] w-full rounded-full bg-[#FF7200]" />
                )}
            </Link>

            <div
                onMouseEnter={clearCloseTimer}
                onMouseLeave={scheduleClose}
                className={`absolute left-1/2 top-full z-50 w-[650px] -translate-x-1/2 pt-4 transition-all duration-200 ${
                    open
                        ? "visible translate-y-0 opacity-100"
                        : "invisible translate-y-2 opacity-0"
                }`}
            >
                <div className="overflow-hidden rounded-xl border border-[#E8E1D7] bg-white shadow-[0_24px_70px_rgba(25,24,21,0.14)]">
                    <div className="grid grid-cols-[215px_1fr]">
                        <div className="relative flex flex-col justify-between overflow-hidden bg-[#191815] p-6 text-white">
                            <div className="absolute -right-14 -top-14 h-44 w-44 rounded-full border border-white/[0.08]" />

                            <div className="absolute -right-8 -top-8 h-32 w-32 rounded-full border border-[#FF7200]/25" />

                            <div className="absolute -bottom-20 -left-16 h-48 w-48 rounded-full bg-[#FF7200]/[0.07] blur-2xl" />

                            <div className="relative">
                                <div className="mb-5 flex h-10 w-10 items-center justify-center rounded-xl bg-[#FF7200] text-white">
                                    <IconSparkles size={20} stroke={1.7} />
                                </div>

                                <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#FF7200]">
                                    Technology partner
                                </p>

                                <h3 className="mt-3 text-[23px] font-bold leading-[1.3] tracking-tight">
                                    Building what comes next.
                                </h3>

                                <p className="mt-3 text-[10px] leading-[1.9] text-white/55">
                                    We combine technology, creativity and
                                    expertise to build solutions that create
                                    real business value.
                                </p>
                            </div>

                            <div className="relative mt-7 border-t border-white/10 pt-4">
                                <div className="mb-3 flex items-center gap-2 text-[9px] font-semibold text-white/60">
                                    <IconCircleCheck
                                        size={14}
                                        className="text-[#FF7200]"
                                    />
                                    Business-focused solutions
                                </div>

                                <Link
                                    href="/services"
                                    onClick={() => setOpen(false)}
                                    className="group inline-flex items-center gap-2 text-[10px] font-bold text-white transition-colors hover:text-[#FF7200]"
                                >
                                    Explore all services

                                    <IconArrowUpRight
                                        size={15}
                                        className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                                    />
                                </Link>
                            </div>
                        </div>

                        <div className="p-6">
                            <div className="mb-4 flex items-center justify-between">
                                <div>
                                    <p className="text-[9px] font-bold uppercase tracking-[0.17em] text-[#FF7200]">
                                        Our capabilities
                                    </p>

                                    <h4 className="mt-1 text-[15px] font-bold text-[#191815]">
                                        Services we deliver
                                    </h4>
                                </div>

                                <span className="rounded-full bg-[#FFF1E5] px-3 py-1.5 text-[9px] font-bold text-[#E85F00]">
                                    {String(services.length).padStart(2, "0")} SERVICES
                                </span>
                            </div>

                            {services.length ? (
                                <div className="grid max-h-[360px] grid-cols-2 gap-2 overflow-y-auto">
                                    {services.map((service, index) => {
                                        const Icon = getServiceIcon(service.icon);
                                        const href = getServiceUrl(service);

                                        return (
                                            <Link
                                                key={service._id || service.slug || index}
                                                href={href}
                                                onClick={() => setOpen(false)}
                                                className="group rounded-lg border border-transparent p-3.5 transition-all duration-200 hover:border-[#F0E4D8] hover:bg-[#FDFBF8]"
                                            >
                                                <div className="mb-3 flex items-center justify-between">
                                                    <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#FFF0E4] text-[#FF7200] transition-all duration-200 group-hover:bg-[#FF7200] group-hover:text-white">
                                                        <Icon size={19} stroke={1.7} />
                                                    </span>

                                                    <span className="text-[9px] font-bold text-[#C9C0B4] group-hover:text-[#FF7200]">
                                                        {String(index + 1).padStart(2, "0")}
                                                    </span>
                                                </div>

                                                <h5 className="text-[10px] font-bold leading-4 text-[#292720] transition-colors group-hover:text-[#FF7200]">
                                                    {service.name}
                                                </h5>

                                                <p className="mt-1.5 line-clamp-2 text-[9px] leading-[1.7] text-[#8A8378]">
                                                    {service.shortDescription ||
                                                        service.tagline ||
                                                        "Explore our professional services."}
                                                </p>

                                                <div className="mt-2 flex items-center gap-1 text-[9px] font-bold text-[#FF7200] opacity-0 transition-opacity group-hover:opacity-100">
                                                    Discover
                                                    <IconArrowUpRight size={12} />
                                                </div>
                                            </Link>
                                        );
                                    })}
                                </div>
                            ) : (
                                <p className="py-10 text-center text-xs text-[#8A8378]">
                                    No services available.
                                </p>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

function MobileMenuLink({ item, pathname, onClick }) {
    const Icon = item.icon;
    const active = isPathActive(pathname, item.href);

    return (
        <Link
            href={item.href}
            onClick={onClick}
            className={`group flex min-h-[48px] items-center justify-between gap-3 border-b border-[#EAE4DB] py-2 transition-colors ${
                active ? "text-[#FF7200]" : "text-[#24221E]"
            }`}
        >
            <span className="flex min-w-0 items-center gap-3">
                <span
                    className={`flex h-[34px] w-[34px] shrink-0 items-center justify-center rounded-[9px] transition-all duration-200 ${
                        active
                            ? "bg-[#FF7200] text-white shadow-sm"
                            : "bg-[#F2EFE9] text-[#71695F] group-hover:bg-[#FFF0E4] group-hover:text-[#FF7200]"
                    }`}
                >
                    <Icon size={17} stroke={1.8} />
                </span>

                <span className="text-[11px] font-bold tracking-[0.005em]">
                    {item.title}
                </span>
            </span>

            <IconChevronRight
                size={16}
                stroke={1.8}
                className="shrink-0 text-[#B8B0A5] transition-all group-hover:translate-x-0.5 group-hover:text-[#FF7200]"
            />
        </Link>
    );
}

function MobileServices({ services, onBack, onClose, pathname }) {
    return (
        <div className="flex h-full min-h-0 flex-col bg-[#FDFCF9]">
            <div className="flex h-[58px] shrink-0 items-center justify-between border-b border-[#E8E1D7] px-5">
                <button
                    type="button"
                    onClick={onBack}
                    className="group flex items-center gap-2 text-[10px] font-bold text-[#292720] transition-colors hover:text-[#FF7200]"
                >
                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#F0ECE5] group-hover:bg-[#FFF0E4]">
                        <IconArrowLeft size={16} />
                    </span>
                    Back to menu
                </button>

                <span className="text-[9px] font-bold uppercase tracking-[0.16em] text-[#8A8378]">
                    Our Services
                </span>
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pb-6 pt-5">
                <div className="mb-5">
                    <div className="inline-flex items-center gap-1.5 rounded-full bg-[#FFF0E4] px-2.5 py-1 text-[9px] font-bold text-[#E85F00]">
                        <IconSparkles size={12} />
                        OUR EXPERTISE
                    </div>

                    <h3 className="mt-3 text-[22px] font-bold leading-[1.3] tracking-tight text-[#191815]">
                        Technology that helps your business grow.
                    </h3>

                    <p className="mt-2 text-[10px] leading-[1.8] text-[#8A8378]">
                        Explore our digital services and discover solutions
                        designed around your business.
                    </p>
                </div>

                <div className="space-y-2.5">
                    {services.map((service, index) => {
                        const Icon = getServiceIcon(service.icon);
                        const href = getServiceUrl(service);
                        const active = isPathActive(pathname, href);

                        return (
                            <Link
                                key={service._id || service.slug || index}
                                href={href}
                                onClick={onClose}
                                className={`group relative flex items-center gap-3 overflow-hidden rounded-xl border p-3 transition-all duration-200 ${
                                    active
                                        ? "border-[#FF7200]/40 bg-[#FFF5ED]"
                                        : "border-[#E8E1D7] bg-white hover:border-[#FF7200]/40 hover:bg-[#FFFCF8]"
                                }`}
                            >
                                <span
                                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] transition-all duration-200 ${
                                        active
                                            ? "bg-[#FF7200] text-white"
                                            : "bg-[#FFF0E4] text-[#FF7200] group-hover:bg-[#FF7200] group-hover:text-white"
                                    }`}
                                >
                                    <Icon size={19} stroke={1.7} />
                                </span>

                                <span className="min-w-0 flex-1">
                                    <span className="block text-[10px] font-bold leading-4 text-[#25231F]">
                                        {service.name}
                                    </span>

                                    <span className="mt-1 line-clamp-2 block text-[9px] leading-[1.65] text-[#8A8378]">
                                        {service.shortDescription ||
                                            service.tagline ||
                                            "Explore our professional services."}
                                    </span>
                                </span>

                                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#F6F3EE] text-[#9A9185] transition-all group-hover:bg-[#FF7200] group-hover:text-white">
                                    <IconArrowUpRight size={15} />
                                </span>
                            </Link>
                        );
                    })}
                </div>

                {!services.length && (
                    <p className="py-8 text-center text-xs text-[#8A8378]">
                        No services available.
                    </p>
                )}

                <div className="mt-5 rounded-xl bg-[#191815] p-4 text-white">
                    <div className="flex items-start gap-3">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#FF7200]">
                            <IconWorld size={19} />
                        </span>

                        <div>
                            <h4 className="text-[11px] font-bold">
                                Looking for something specific?
                            </h4>

                            <p className="mt-1 text-[9px] leading-[1.7] text-white/55">
                                Talk to our team and find the right technology
                                solution.
                            </p>
                        </div>
                    </div>

                    <Link
                        href="/contact"
                        onClick={onClose}
                        className="mt-4 flex min-h-[37px] items-center justify-center gap-2 rounded-lg bg-[#FF7200] text-[10px] font-bold text-white transition-colors hover:bg-white hover:text-[#191815]"
                    >
                        Talk to our team
                        <IconArrowUpRight size={14} />
                    </Link>
                </div>
            </div>
        </div>
    );
}

function MobileDrawer({
    open,
    onClose,
    pathname,
    navigation,
    services,
    settings,
}) {
    const [mounted, setMounted] = useState(false);
    const [showServices, setShowServices] = useState(false);

    useEffect(() => {
        setMounted(true);
    }, []);

    useEffect(() => {
        if (!open) {
            setShowServices(false);
            return;
        }

        const handleKeyDown = (event) => {
            if (event.key === "Escape") onClose();
        };

        const previousOverflow = document.body.style.overflow;

        document.body.style.overflow = "hidden";

        window.addEventListener("keydown", handleKeyDown);

        return () => {
            document.body.style.overflow = previousOverflow;
            window.removeEventListener("keydown", handleKeyDown);
        };
    }, [open, onClose]);

    useEffect(() => {
        setShowServices(false);
    }, [pathname]);

    if (!mounted) return null;

    const logo = getImageUrl(settings.logo);

    return createPortal(
        <div
            className={`fixed inset-0 z-[999] lg:hidden ${
                open ? "visible" : "invisible pointer-events-none"
            }`}
            aria-hidden={!open}
        >
            <button
                type="button"
                aria-label="Close navigation menu"
                onClick={onClose}
                className={`absolute inset-0 bg-[#191815]/55 transition-opacity duration-300 ${
                    open ? "opacity-100" : "opacity-0"
                }`}
            />

            <aside
                className={`absolute right-0 top-0 flex h-[100dvh] w-[min(88vw,390px)] flex-col overflow-hidden bg-[#FDFCF9] shadow-[-20px_0_60px_rgba(0,0,0,0.16)] transition-transform duration-300 ease-out ${
                    open ? "translate-x-0" : "translate-x-full"
                }`}
            >
                <div className="flex h-[58px] shrink-0 items-center justify-between bg-[#191815] px-5">
                    <Link
                        href="/"
                        onClick={onClose}
                        className="flex h-9 max-w-[180px] items-center"
                    >
                        {logo ? (
                            <img
                                src={logo}
                                alt={settings.siteName || "Website"}
                                className="max-h-9 max-w-[170px] object-contain brightness-0 invert"
                            />
                        ) : (
                            <span className="text-sm font-bold text-white">
                                {settings.siteName}
                            </span>
                        )}
                    </Link>

                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Close menu"
                        className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-white transition-all hover:rotate-90 hover:bg-[#FF7200]"
                    >
                        <IconX size={17} stroke={1.8} />
                    </button>
                </div>

                <div className="relative min-h-0 flex-1 overflow-hidden">
                    <div
                        className={`absolute inset-0 flex flex-col overflow-y-auto overscroll-contain px-5 pb-5 pt-5 transition-transform duration-300 ${
                            showServices ? "-translate-x-full" : "translate-x-0"
                        }`}
                    >
                        <div className="mb-4 shrink-0">
                            <span className="inline-flex items-center gap-1.5 text-[9px] font-bold uppercase tracking-[0.18em] text-[#FF7200]">
                                <span className="h-1.5 w-1.5 rounded-full bg-[#FF7200]" />
                                Explore our website
                            </span>

                            <h2 className="mt-2 text-[23px] font-bold leading-[1.25] tracking-tight text-[#191815]">
                                Ideas into
                                <span className="text-[#FF7200]">
                                    {" "}innovation.
                                </span>
                            </h2>

                            <p className="mt-1.5 max-w-[260px] text-[10px] leading-[1.7] text-[#8A8378]">
                                Discover technology and digital solutions
                                for your business.
                            </p>
                        </div>

                        <nav className="shrink-0">
                            {navigation.map((item) => {
                                if (item.hasDropdown) {
                                    const Icon = item.icon;

                                    const activeService =
                                        services.some((service) => {
                                            const href = getServiceUrl(service);

                                            return (
                                                pathname === href ||
                                                pathname.startsWith(`${href}/`)
                                            );
                                        }) ||
                                        isPathActive(pathname, "/services");

                                    return (
                                        <button
                                            key={item.title}
                                            type="button"
                                            onClick={() => setShowServices(true)}
                                            className={`group flex min-h-[48px] w-full items-center justify-between gap-3 border-b border-[#EAE4DB] py-2 transition-colors ${
                                                activeService
                                                    ? "text-[#FF7200]"
                                                    : "text-[#24221E]"
                                            }`}
                                        >
                                            <span className="flex items-center gap-3">
                                                <span
                                                    className={`flex h-[34px] w-[34px] items-center justify-center rounded-[9px] transition-all ${
                                                        activeService
                                                            ? "bg-[#FF7200] text-white"
                                                            : "bg-[#F2EFE9] text-[#71695F] group-hover:bg-[#FFF0E4] group-hover:text-[#FF7200]"
                                                    }`}
                                                >
                                                    <Icon size={17} stroke={1.8} />
                                                </span>

                                                <span className="text-[11px] font-bold">
                                                    {item.title}
                                                </span>
                                            </span>

                                            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#F5F2EC] text-[#9A9185] transition-all group-hover:bg-[#FFF0E4] group-hover:text-[#FF7200]">
                                                <IconChevronRight size={15} />
                                            </span>
                                        </button>
                                    );
                                }

                                return (
                                    <MobileMenuLink
                                        key={item.title}
                                        item={item}
                                        pathname={pathname}
                                        onClick={onClose}
                                    />
                                );
                            })}
                        </nav>

                        <div className="mt-5 shrink-0">
                            <ActionButton href="/contact">
                                Let's Talk
                            </ActionButton>
                        </div>

                        <div className="mt-5 shrink-0 rounded-xl border border-[#E8E1D7] bg-white p-3.5">
                            <p className="mb-2.5 text-[9px] font-bold uppercase tracking-[0.16em] text-[#8A8378]">
                                Have a project in mind?
                            </p>

                            {settings.email && (
                                <a
                                    href={`mailto:${settings.email}`}
                                    className="flex items-center gap-2.5 py-1.5 text-[10px] font-semibold text-[#292720] hover:text-[#FF7200]"
                                >
                                    <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#FFF0E4] text-[#FF7200]">
                                        <IconMail size={14} />
                                    </span>
                                    {settings.email}
                                </a>
                            )}

                            {settings.phone && (
                                <a
                                    href={`tel:${settings.phone.replace(/[^\d+]/g, "")}`}
                                    className="flex items-center gap-2.5 py-1.5 text-[10px] font-semibold text-[#292720] hover:text-[#FF7200]"
                                >
                                    <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#FFF0E4] text-[#FF7200]">
                                        <IconPhone size={14} />
                                    </span>
                                    {settings.phone}
                                </a>
                            )}
                        </div>

                        <div className="mt-4 shrink-0 border-t border-[#E8E1D7] pt-4">
                            <div className="flex items-center justify-between">
                                <p className="text-[9px] font-bold uppercase tracking-[0.15em] text-[#8A8378]">
                                    Follow us
                                </p>

                                <SocialLinks
                                    settings={settings}
                                    mobile
                                />
                            </div>
                        </div>

                        <p className="mt-4 shrink-0 text-[9px] font-medium text-[#A59D91]">
                            © {new Date().getFullYear()} {settings.siteName}.
                            All rights reserved.
                        </p>
                    </div>

                    <div
                        className={`absolute inset-0 transition-transform duration-300 ${
                            showServices
                                ? "translate-x-0"
                                : "translate-x-full"
                        }`}
                    >
                        <MobileServices
                            services={services}
                            pathname={pathname}
                            onBack={() => setShowServices(false)}
                            onClose={onClose}
                        />
                    </div>
                </div>
            </aside>
        </div>,
        document.body
    );
}

export default function Header() {
    const pathname = usePathname();

    const [mobileOpen, setMobileOpen] = useState(false);
    const [scrolled, setScrolled] = useState(false);

    const [settings, setSettings] = useState(defaultSettings);
    const [services, setServices] = useState([]);

    const closeMobileMenu = useCallback(() => {
        setMobileOpen(false);
    }, []);

    // FETCH SITE SETTINGS AND SERVICES
    useEffect(() => {
        let isMounted = true;

        const fetchHeaderData = async () => {
            try {
                const [settingsResponse, servicesResponse] =
                    await Promise.all([
                        fetch(`${API_URL}/api/site-settings/public`, {
                            method: "GET",
                            headers: {
                                Accept: "application/json",
                            },
                            cache: "no-store",
                        }),

                        fetch(`${API_URL}/api/services`, {
                            method: "GET",
                            headers: {
                                Accept: "application/json",
                            },
                            cache: "no-store",
                        }),
                    ]);

                if (!settingsResponse.ok) {
                    throw new Error(
                        `Site Settings Error (${settingsResponse.status})`
                    );
                }

                if (!servicesResponse.ok) {
                    throw new Error(
                        `Services Error (${servicesResponse.status})`
                    );
                }

                const [settingsResult, servicesResult] =
                    await Promise.all([
                        settingsResponse.json(),
                        servicesResponse.json(),
                    ]);

                if (!isMounted) return;

                const settingsData =
                    settingsResult.settings ||
                    settingsResult.siteSettings ||
                    settingsResult.data ||
                    {};

                setSettings({
                    ...defaultSettings,
                    ...settingsData,
                });

                const servicesData =
                    servicesResult.services ||
                    servicesResult.data ||
                    [];

                const activeServices = Array.isArray(servicesData)
                    ? servicesData
                        .filter((service) => {
                            return (
                                service.status === "active" ||
                                service.status === true
                            );
                        })
                        .sort((a, b) => {
                            return (
                                Number(a.sortOrder || 0) -
                                Number(b.sortOrder || 0)
                            );
                        })
                    : [];

                setServices(activeServices);
            } catch (error) {
                console.error("Header API Error:", error);
            }
        };

        fetchHeaderData();

        return () => {
            isMounted = false;
        };
    }, []);

    // STICKY HEADER SCROLL EFFECT
    useEffect(() => {
        const handleScroll = () => {
            setScrolled(window.scrollY > 20);
        };

        handleScroll();

        window.addEventListener("scroll", handleScroll, {
            passive: true,
        });

        return () => {
            window.removeEventListener("scroll", handleScroll);
        };
    }, []);

    // CLOSE MOBILE MENU ON ROUTE CHANGE
    useEffect(() => {
        setMobileOpen(false);
    }, [pathname]);

    const navigation = staticNavigation;
    const logo = getImageUrl(settings.logo);

    return (
        <>
            {/* TOP CONTACT BAR - SCROLLS AWAY */}
            <div className="relative z-[101] hidden bg-[#191815] text-white lg:block">
                <div className="mx-auto flex h-[36px] max-w-[1320px] items-center justify-between px-6 xl:px-8">
                    <div className="flex items-center gap-6">
                        {settings.email && (
                            <a
                                href={`mailto:${settings.email}`}
                                className="flex items-center gap-2 text-[12px] font-medium text-white/65 transition-colors hover:text-[#FF7200]"
                            >
                                <IconMail
                                    size={13}
                                    className="text-[#FF7200]"
                                />
                                {settings.email}
                            </a>
                        )}

                        {settings.email && settings.phone && (
                            <span className="h-3 w-px bg-white/15" />
                        )}

                        {settings.phone && (
                            <a
                                href={`tel:${settings.phone.replace(/[^\d+]/g, "")}`}
                                className="flex items-center gap-2 text-[12px] font-medium text-white/65 transition-colors hover:text-[#FF7200]"
                            >
                                <IconPhone
                                    size={13}
                                    className="text-[#FF7200]"
                                />
                                {settings.phone}
                            </a>
                        )}
                    </div>

                    <div className="flex items-center gap-4">
                        {getSocialLinks(settings).length > 0 && (
                            <>
                                <span className="text-[9px] font-semibold uppercase tracking-[0.14em] text-white/45">
                                    Follow us
                                </span>

                                <SocialLinks settings={settings} />
                            </>
                        )}
                    </div>
                </div>
            </div>

            {/* STICKY MAIN NAVIGATION */}
            <header
                className={`sticky top-0 z-[100] w-full border-b border-[#E8E1D7] bg-[#FDFCF9]/[0.97] backdrop-blur-xl transition-all duration-300 ${
                    scrolled
                        ? "shadow-[0_5px_25px_rgba(25,24,21,0.09)]"
                        : "shadow-none"
                }`}
            >
                <div
                    className={`mx-auto flex max-w-[1320px] items-center justify-between px-5 transition-all duration-300 sm:px-6 xl:px-8 ${
                        scrolled
                            ? "h-[64px]"
                            : "h-[72px]"
                    }`}
                >
                    {/* LOGO */}
                    <Link
                        href="/"
                        aria-label={`${settings.siteName} Home`}
                        className="flex h-[46px] w-[185px] shrink-0 items-center sm:w-[205px]"
                    >
                        {logo ? (
                            <img
                                src={logo}
                                alt={settings.siteName}
                                className={`max-w-full object-contain object-left transition-all duration-300 ${
                                    scrolled
                                        ? "max-h-[40px]"
                                        : "max-h-[46px]"
                                }`}
                            />
                        ) : (
                            <span className="text-lg font-bold text-[#191815]">
                                {settings.siteName}
                            </span>
                        )}
                    </Link>

                    {/* DESKTOP NAVIGATION */}
                    <nav className="hidden h-full items-center gap-7 lg:flex xl:gap-9">
                        {navigation.map((item) => (
                            <DesktopNavLink
                                key={item.title}
                                item={item}
                                pathname={pathname}
                                services={services}
                            />
                        ))}
                    </nav>

                    {/* DESKTOP CTA */}
                    <div className="hidden items-center lg:flex">
                        <ActionButton href="/contact">
                            Let's Talk
                        </ActionButton>
                    </div>

                    {/* MOBILE TOGGLE */}
                    <button
                        type="button"
                        aria-label={
                            mobileOpen ? "Close menu" : "Open menu"
                        }
                        aria-expanded={mobileOpen}
                        onClick={() => {
                            setMobileOpen((previous) => !previous);
                        }}
                        className="flex h-10 w-10 items-center justify-center text-[#191815] transition-all duration-300 hover:rotate-90 hover:text-[#FF7200] lg:hidden"
                    >
                        {mobileOpen ? (
                            <IconX size={25} stroke={1.7} />
                        ) : (
                            <IconMenu2 size={26} stroke={1.7} />
                        )}
                    </button>
                </div>
            </header>

            {/* MOBILE DRAWER */}
            <MobileDrawer
                open={mobileOpen}
                onClose={closeMobileMenu}
                pathname={pathname}
                navigation={navigation}
                services={services}
                settings={settings}
            />
        </>
    );
}
