
"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { Toaster, toast } from "react-hot-toast";

import {
    IconActivity,
    IconBell,
    IconChevronDown,
    IconChevronRight,
    IconCreditCard,
    IconFileAnalytics,
    IconHelp,
    IconLayoutDashboard,
    IconLogout,
    IconMenu2,
    IconSearch,
    IconSettings,
    IconShieldCheck,
    IconShoppingBag,
    IconUser,
    IconUserCircle,
    IconUsers,
    IconWorld,
    IconX,
} from "@tabler/icons-react";

/* API CONFIGURATION */

const API_URL = (process.env.NEXT_PUBLIC_API_URL || "").replace(/\/+$/, "");

const getToken = () => {
    if (typeof document === "undefined") return "";

    const cookie = document.cookie
        .split("; ")
        .find((row) => row.startsWith("admin_token="));

    return cookie
        ? decodeURIComponent(cookie.substring("admin_token=".length))
        : localStorage.getItem("admin_token") ||
          localStorage.getItem("token") ||
          "";
};

const getStoredAdmin = () => {
    if (typeof window === "undefined") return null;

    try {
        return JSON.parse(
            localStorage.getItem("admin_user") ||
            localStorage.getItem("user") ||
            "null"
        );
    } catch {
        return null;
    }
};

const getResponseData = (response) => {
    return response?.data?.data ||
        response?.data?.settings ||
        response?.data ||
        response?.settings ||
        response?.user ||
        response ||
        {};
};

const getAssetUrl = (path) => {
    if (!path || typeof path !== "string") return "";

    if (
        path.startsWith("http://") ||
        path.startsWith("https://") ||
        path.startsWith("data:") ||
        path.startsWith("blob:")
    ) {
        return path;
    }

    const apiOrigin = API_URL.replace(/\/api\/?$/, "");

    return `${apiOrigin}/${path.replace(/^\/+/, "")}`;
};

/* MENU CONFIGURATION */

const menuItems = [
    {
        title: "Dashboard",
        icon: IconLayoutDashboard,
        href: "/admin/dashboard",
        permission: "dashboard",
    },
    {
        title: "User Management",
        icon: IconUsers,
        permission: "users",
        children: [
            {
                title: "All Users",
                href: "/admin/users",
                permission: "users.view",
            },
        ],
    },
    {
        title: "Services",
        icon: IconShoppingBag,
        permission: "services",
        children: [
            {
                title: "All Services",
                href: "/admin/services",
                permission: "services.view",
            },
            {
                title: "Categories",
                href: "/admin/categories",
                permission: "categories.view",
            },
            {
                title: "Add Service",
                href: "/admin/services/create",
                permission: "services.create",
            },
        ],
    },
    {
        title: "Settings",
        icon: IconSettings,
        permission: "settings",
        children: [
            {
                title: "General Settings",
                href: "/admin/settings",
                permission: "settings.general",
            },
            {
                title: "Website Settings",
                href: "/admin/settings/website",
                permission: "settings.website",
            },
        ],
    },
    {
        title: "Help & Support",
        icon: IconHelp,
        href: "/admin/support",
        permission: "support",
    },
];

/* HELPERS */

const isRouteActive = (pathname, href) => {
    if (!href) return false;

    if (href === "/admin/dashboard") {
        return pathname === href;
    }

    return pathname === href || pathname.startsWith(`${href}/`);
};

const getPageTitle = (pathname) => {
    for (const item of menuItems) {
        if (item.href && isRouteActive(pathname, item.href)) {
            return item.title;
        }

        const child = item.children?.find((entry) =>
            isRouteActive(pathname, entry.href)
        );

        if (child) return child.title;
    }

    if (pathname.startsWith("/admin/profile")) return "My Profile";
    if (pathname.startsWith("/admin/notifications")) return "Notifications";
    if (pathname.startsWith("/admin/activity")) return "Activity Log";

    return "Admin Panel";
};

const getInitials = (name = "Admin") => {
    return String(name)
        .trim()
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0].toUpperCase())
        .join("") || "A";
};

const getAdminName = (admin) => {
    return (
        admin?.name ||
        admin?.full_name ||
        admin?.username ||
        admin?.firstName ||
        admin?.first_name ||
        "Administrator"
    );
};

const getAdminRole = (admin) => {
    const role = admin?.role;

    return (
        (typeof role === "object" ? role?.name : role) ||
        admin?.role_name ||
        admin?.user_type ||
        admin?.type ||
        "Admin"
    );
};

const getPermissions = (admin) => {
    const permissions =
        admin?.permissions ||
        admin?.role?.permissions ||
        admin?.role?.permission ||
        [];

    if (!Array.isArray(permissions)) return [];

    return permissions.map((permission) =>
        typeof permission === "string"
            ? permission
            : permission?.name || permission?.slug || ""
    ).filter(Boolean);
};

const isSuperAdmin = (admin) => {
    const role = getAdminRole(admin).toLowerCase().replace(/[\s_-]/g, "");

    return (
        ["superadmin", "superadministrator", "owner"].includes(role) ||
        admin?.is_super_admin === true
    );
};

const canAccess = (admin, permission) => {
    if (isSuperAdmin(admin)) return true;

    const permissions = getPermissions(admin);

    // If the backend does not return permissions,
    // keep existing menu access instead of hiding everything.
    if (!permissions.length) return true;

    return (
        permissions.includes("*") ||
        permissions.includes("all") ||
        permissions.includes(permission)
    );
};

const getVisibleMenu = (admin) => {
    return menuItems
        .map((item) => {
            if (!canAccess(admin, item.permission)) return null;

            if (!item.children) return item;

            const children = item.children.filter((child) =>
                canAccess(admin, child.permission)
            );

            return children.length ? { ...item, children } : null;
        })
        .filter(Boolean);
};

/* SIDEBAR */

function Sidebar({
    mobileOpen,
    setMobileOpen,
    pathname,
    admin,
    settings,
}) {
    const visibleMenu = useMemo(
        () => getVisibleMenu(admin),
        [admin]
    );

    const activeGroup = visibleMenu.find((item) =>
        item.children?.some((child) =>
            isRouteActive(pathname, child.href)
        )
    );

    const [expanded, setExpanded] = useState(
        activeGroup?.title || ""
    );

    useEffect(() => {
        if (activeGroup) {
            setExpanded(activeGroup.title);
        }
    }, [pathname, activeGroup?.title]);

    const adminName = getAdminName(admin);
    const adminImage = getAssetUrl(
        admin?.profile_image ||
        admin?.avatar ||
        admin?.image ||
        admin?.photo
    );

    const logo = getAssetUrl(
        settings?.logo ||
        settings?.site_logo ||
        settings?.logo_url ||
        settings?.website_logo
    );

    const siteName =
        settings?.site_name ||
        settings?.website_name ||
        settings?.company_name ||
        settings?.name ||
        "GlobalTechNext";

    const tagline =
        settings?.tagline ||
        settings?.site_tagline ||
        "Admin Panel";

    return (
        <>
            {mobileOpen && (
                <button
                    type="button"
                    aria-label="Close sidebar"
                    onClick={() => setMobileOpen(false)}
                    className="fixed inset-0 z-40 bg-black/55 backdrop-blur-[2px] lg:hidden"
                />
            )}

            <aside
                className={`fixed inset-y-0 left-0 z-50 flex w-[255px] flex-col border-r border-white/[0.07] bg-[#191815] text-white transition-transform duration-300 ${
                    mobileOpen
                        ? "translate-x-0"
                        : "-translate-x-full lg:translate-x-0"
                }`}
            >
                {/* BRAND */}

                <div className="flex h-[76px] shrink-0 items-center justify-between border-b border-white/[0.08] px-5">
                    <Link
                        href="/admin/dashboard"
                        onClick={() => setMobileOpen(false)}
                        className="flex min-w-0 items-center gap-3"
                    >
                        {logo ? (
                            <div className="relative flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-white p-1.5">
                                <Image
                                    src={logo}
                                    alt={siteName}
                                    fill
                                    unoptimized
                                    sizes="40px"
                                    className="object-contain p-1"
                                />
                            </div>
                        ) : (
                            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#FF7200] text-white">
                                <IconWorld size={21} />
                            </div>
                        )}

                        <div className="min-w-0">
                            <h2 className="truncate text-[14px] font-extrabold tracking-tight text-white">
                                {siteName}
                            </h2>

                            <p className="mt-0.5 truncate text-[9px] font-medium uppercase tracking-[1.5px] text-white/40">
                                {tagline}
                            </p>
                        </div>
                    </Link>

                    <button
                        type="button"
                        onClick={() => setMobileOpen(false)}
                        aria-label="Close menu"
                        className="rounded-lg p-1.5 text-white/50 hover:bg-white/10 hover:text-white lg:hidden"
                    >
                        <IconX size={19} />
                    </button>
                </div>

                {/* MENU */}

                <div className="sidebar-scroll min-h-0 flex-1 overflow-y-auto px-3 py-5">
                    <p className="mb-3 px-3 text-[9px] font-bold uppercase tracking-[1.8px] text-white/30">
                        Main Menu
                    </p>

                    <nav className="space-y-1">
                        {visibleMenu.map((item) => {
                            const Icon = item.icon;

                            const active = item.href
                                ? isRouteActive(pathname, item.href)
                                : item.children?.some((child) =>
                                      isRouteActive(pathname, child.href)
                                  );

                            const open = expanded === item.title;

                            if (!item.children) {
                                return (
                                    <Link
                                        key={item.title}
                                        href={item.href}
                                        onClick={() => setMobileOpen(false)}
                                        className={`flex h-10 items-center gap-3 rounded-lg px-3 text-[11px] font-semibold transition-all ${
                                            active
                                                ? "bg-[#FF7200] text-white shadow-lg shadow-orange-950/20"
                                                : "text-white/55 hover:bg-white/[0.07] hover:text-white"
                                        }`}
                                    >
                                        <Icon size={17} />
                                        <span className="flex-1">
                                            {item.title}
                                        </span>
                                        {active && (
                                            <span className="h-1.5 w-1.5 rounded-full bg-white" />
                                        )}
                                    </Link>
                                );
                            }

                            return (
                                <div key={item.title}>
                                    <button
                                        type="button"
                                        onClick={() =>
                                            setExpanded(open ? "" : item.title)
                                        }
                                        aria-expanded={open}
                                        className={`flex h-10 w-full items-center gap-3 rounded-lg px-3 text-left text-[11px] font-semibold transition-all ${
                                            active
                                                ? "bg-white/[0.08] text-white"
                                                : "text-white/55 hover:bg-white/[0.07] hover:text-white"
                                        }`}
                                    >
                                        <Icon
                                            size={17}
                                            className={active ? "text-[#FF8C35]" : ""}
                                        />

                                        <span className="flex-1">
                                            {item.title}
                                        </span>

                                        <IconChevronDown
                                            size={14}
                                            className={`transition-transform ${
                                                open
                                                    ? "rotate-180 text-[#FF7200]"
                                                    : "text-white/40"
                                            }`}
                                        />
                                    </button>

                                    {open && (
                                        <div className="relative ml-[21px] mt-1 space-y-0.5 border-l border-white/15 py-1 pl-4">
                                            {item.children.map((child) => {
                                                const childActive =
                                                    isRouteActive(
                                                        pathname,
                                                        child.href
                                                    );

                                                return (
                                                    <Link
                                                        key={child.href}
                                                        href={child.href}
                                                        onClick={() =>
                                                            setMobileOpen(false)
                                                        }
                                                        className={`group relative flex min-h-[34px] items-center gap-2 rounded-md px-2.5 text-[10.5px] font-medium transition-all ${
                                                            childActive
                                                                ? "bg-[#FF7200]/15 text-[#FF8C35]"
                                                                : "text-white/45 hover:bg-white/[0.05] hover:text-white/90"
                                                        }`}
                                                    >
                                                        <span className={`h-1 w-1 shrink-0 rounded-full ${
                                                            childActive
                                                                ? "bg-[#FF7200]"
                                                                : "bg-white/25"
                                                        }`} />

                                                        <span className="flex-1">
                                                            {child.title}
                                                        </span>

                                                        {childActive && (
                                                            <IconChevronRight
                                                                size={12}
                                                                className="text-[#FF7200]"
                                                            />
                                                        )}
                                                    </Link>
                                                );
                                            })}
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </nav>

                    <div className="mt-7 rounded-xl border border-white/[0.08] bg-white/[0.035] p-3.5">
                        <div className="mb-2 flex items-center gap-2">
                            <IconShieldCheck
                                size={16}
                                className="text-[#FF7200]"
                            />
                            <span className="text-[10px] font-semibold text-white/80">
                                Secure Admin
                            </span>
                        </div>

                        <p className="text-[9px] leading-5 text-white/35">
                            Your dashboard is protected with secure access controls.
                        </p>
                    </div>
                </div>

                {/* LOGGED-IN ADMIN */}

                <div className="shrink-0 border-t border-white/[0.08] p-3">
                    <div className="flex items-center gap-2.5 rounded-lg bg-white/[0.05] p-2.5">
                        {adminImage ? (
                            <Image
                                src={adminImage}
                                alt={adminName}
                                width={34}
                                height={34}
                                unoptimized
                                className="h-8 w-8 shrink-0 rounded-full object-cover"
                            />
                        ) : (
                            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#FF7200] text-[11px] font-bold text-white">
                                {getInitials(adminName)}
                            </div>
                        )}

                        <div className="min-w-0 flex-1">
                            <p className="truncate text-[10px] font-semibold text-white">
                                {adminName}
                            </p>
                            <p className="mt-0.5 truncate text-[9px] text-white/40">
                                {getAdminRole(admin)}
                            </p>
                        </div>

                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                    </div>
                </div>
            </aside>
        </>
    );
}

/* HEADER */

function Header({
    pathname,
    setMobileOpen,
    handleLogout,
    loggingOut,
    admin,
}) {
    const [profileOpen, setProfileOpen] = useState(false);
    const [notificationOpen, setNotificationOpen] = useState(false);

    const profileRef = useRef(null);
    const notificationRef = useRef(null);

    const pageTitle = getPageTitle(pathname);

    const adminName = getAdminName(admin);
    console.log(adminName);
    const adminEmail = admin?.email || admin?.username || "";
    const adminRole = getAdminRole(admin);

    const adminImage = getAssetUrl(
        admin?.profile_image ||
        admin?.avatar ||
        admin?.image ||
        admin?.photo
    );

    useEffect(() => {
        const handleOutsideClick = (event) => {
            if (
                profileRef.current &&
                !profileRef.current.contains(event.target)
            ) {
                setProfileOpen(false);
            }

            if (
                notificationRef.current &&
                !notificationRef.current.contains(event.target)
            ) {
                setNotificationOpen(false);
            }
        };

        const handleEscape = (event) => {
            if (event.key === "Escape") {
                setProfileOpen(false);
                setNotificationOpen(false);
            }
        };

        document.addEventListener("mousedown", handleOutsideClick);
        document.addEventListener("keydown", handleEscape);

        return () => {
            document.removeEventListener("mousedown", handleOutsideClick);
            document.removeEventListener("keydown", handleEscape);
        };
    }, []);

    useEffect(() => {
        setProfileOpen(false);
        setNotificationOpen(false);
    }, [pathname]);

    return (
        <header className="relative z-30 flex h-[70px] shrink-0 items-center justify-between border-b border-[#EAE5DE] bg-white px-4 sm:px-6 lg:px-8">
            <div className="flex min-w-0 items-center gap-3">
                <button
                    type="button"
                    onClick={() => setMobileOpen(true)}
                    aria-label="Open sidebar"
                    className="rounded-lg border border-[#EAE5DE] p-2 text-[#191815] transition hover:border-[#FF7200] hover:text-[#FF7200] lg:hidden"
                >
                    <IconMenu2 size={19} />
                </button>

                <div className="min-w-0">
                    <div className="mb-1 hidden items-center gap-1.5 text-[9px] text-[#A39B91] sm:flex">
                        <span>Workspace</span>
                        <IconChevronRight size={11} />
                        <span className="font-semibold text-[#FF7200]">
                            {pageTitle}
                        </span>
                    </div>

                    <h1 className="truncate text-[14px] font-bold text-[#191815] sm:text-[16px]">
                        {pageTitle}
                    </h1>

                    <p className="hidden text-[9px] text-[#999187] sm:block">
                        Manage your platform and business activities.
                    </p>
                </div>
            </div>

            <div className="flex items-center gap-2 sm:gap-3">
                <div className="relative hidden md:block">
                    <IconSearch
                        size={16}
                        className="absolute left-3 top-1/2 -translate-y-1/2 text-[#9B948B]"
                    />
                    <input
                        type="search"
                        placeholder="Search anything..."
                        className="h-9 w-[210px] rounded-lg border border-[#EAE5DE] bg-[#FBFAF7] pl-9 pr-3 text-[10px] text-[#29251F] outline-none transition placeholder:text-[#AAA297] focus:border-[#FF7200] focus:bg-white focus:ring-2 focus:ring-[#FF7200]/10"
                    />
                </div>

                {/* NOTIFICATIONS */}

                <div className="relative" ref={notificationRef}>
                    <button
                        type="button"
                        onClick={() => {
                            setNotificationOpen(!notificationOpen);
                            setProfileOpen(false);
                        }}
                        aria-label="Notifications"
                        className="relative flex h-9 w-9 items-center justify-center rounded-lg border border-[#EAE5DE] text-[#777168] transition hover:bg-[#FBFAF7]"
                    >
                        <IconBell size={18} />
                    </button>

                    {notificationOpen && (
                        <div className="absolute right-0 top-12 z-50 w-[285px] overflow-hidden rounded-xl border border-[#EAE5DE] bg-white shadow-xl">
                            <div className="border-b border-[#F0ECE6] px-4 py-3">
                                <h3 className="text-[12px] font-bold text-[#191815]">
                                    Notifications
                                </h3>
                                <p className="mt-0.5 text-[9px] text-[#999187]">
                                    Your recent notifications
                                </p>
                            </div>

                            <div className="px-4 py-9 text-center">
                                <IconBell
                                    size={24}
                                    className="mx-auto mb-2 text-[#C7BFB4]"
                                />
                                <p className="text-[10px] font-semibold text-[#777168]">
                                    No notifications
                                </p>
                                <p className="mt-1 text-[9px] text-[#AAA297]">
                                    You are all caught up.
                                </p>
                            </div>

                            <Link
                                href="/admin/notifications"
                                onClick={() => setNotificationOpen(false)}
                                className="block border-t border-[#F0ECE6] px-4 py-3 text-center text-[10px] font-bold text-[#FF7200] hover:bg-orange-50"
                            >
                                View all notifications
                            </Link>
                        </div>
                    )}
                </div>

                {/* ADMIN PROFILE */}

                <div className="relative" ref={profileRef}>
                    <button
                        type="button"
                        onClick={() => {
                            setProfileOpen(!profileOpen);
                            setNotificationOpen(false);
                        }}
                        aria-expanded={profileOpen}
                        aria-haspopup="menu"
                        className={`flex h-10 items-center gap-2 rounded-lg border px-2 transition sm:px-2.5 ${
                            profileOpen
                                ? "border-[#FF7200]/30 bg-orange-50"
                                : "border-transparent hover:border-[#EAE5DE] hover:bg-[#FBFAF7]"
                        }`}
                    >
                        {adminImage ? (
                            <Image
                                src={adminImage}
                                alt={adminName}
                                width={32}
                                height={32}
                                unoptimized
                                className="h-8 w-8 rounded-full object-cover"
                            />
                        ) : (
                            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#191815] text-[11px] font-bold text-white ring-2 ring-orange-100">
                                {getInitials(adminName)}
                            </div>
                        )}

                        <div className="hidden text-left sm:block">
                            <p className="max-w-[120px] truncate text-[10px] font-bold text-[#25221D]">
                                {adminName}
                            </p>
                            <p className="text-[9px] text-[#938C82]">
                                {adminRole}
                            </p>
                        </div>

                        <IconChevronDown
                            size={14}
                            className={`hidden text-[#8C857B] transition-transform sm:block ${
                                profileOpen ? "rotate-180 text-[#FF7200]" : ""
                            }`}
                        />
                    </button>

                    {profileOpen && (
                        <div
                            role="menu"
                            className="absolute right-0 top-[52px] z-50 w-[245px] overflow-hidden rounded-xl border border-[#EAE5DE] bg-white shadow-[0_15px_45px_rgba(25,24,21,0.14)]"
                        >
                            <div className="border-b border-[#F0ECE6] bg-[#FBFAF7] px-4 py-4">
                                <div className="flex items-center gap-3">
                                    {adminImage ? (
                                        <Image
                                            src={adminImage}
                                            alt={adminName}
                                            width={42}
                                            height={42}
                                            unoptimized
                                            className="h-10 w-10 rounded-full object-cover"
                                        />
                                    ) : (
                                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#191815] text-sm font-bold text-white ring-2 ring-orange-100">
                                            {getInitials(adminName)}
                                        </div>
                                    )}

                                    <div className="min-w-0">
                                        <p className="truncate text-[12px] font-bold text-[#191815]">
                                            {adminName}
                                        </p>
                                        <p className="truncate text-[9px] text-[#938C82]">
                                            {adminEmail}
                                        </p>
                                        <span className="mt-1.5 inline-flex rounded-md bg-orange-50 px-2 py-0.5 text-[8px] font-bold uppercase tracking-wide text-[#FF7200]">
                                            {adminRole}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            <div className="p-2">
                                <p className="px-2 pb-1 pt-1 text-[8px] font-bold uppercase tracking-[1.4px] text-[#AAA297]">
                                    Account
                                </p>

                                {[
                                    {
                                        title: "My Profile",
                                        href: "/admin/profile",
                                        icon: IconUserCircle,
                                    },
                                    {
                                        title: "Account Settings",
                                        href: "/admin/settings",
                                        icon: IconSettings,
                                    },
                                    {
                                        title: "Activity Log",
                                        href: "/admin/activity",
                                        icon: IconActivity,
                                    },
                                ].map((item) => {
                                    const Icon = item.icon;

                                    return (
                                        <Link
                                            key={item.href}
                                            href={item.href}
                                            role="menuitem"
                                            onClick={() => setProfileOpen(false)}
                                            className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-[10px] font-semibold text-[#5E584F] transition hover:bg-orange-50 hover:text-[#FF7200]"
                                        >
                                            <Icon size={17} />
                                            <span className="flex-1">
                                                {item.title}
                                            </span>
                                            <IconChevronRight
                                                size={13}
                                                className="text-[#B5AEA4]"
                                            />
                                        </Link>
                                    );
                                })}
                            </div>

                            <div className="border-t border-[#F0ECE6] p-2">
                                <button
                                    type="button"
                                    role="menuitem"
                                    disabled={loggingOut}
                                    onClick={() => {
                                        setProfileOpen(false);
                                        handleLogout();
                                    }}
                                    className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-[10px] font-bold text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                                >
                                    <IconLogout size={17} />
                                    {loggingOut ? "Logging out..." : "Logout"}
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </header>
    );
}

/* ADMIN LAYOUT */

export default function AdminLayout({ children }) {
    const pathname = usePathname();
    const router = useRouter();

    const [mobileOpen, setMobileOpen] = useState(false);
    const [loggingOut, setLoggingOut] = useState(false);
    const [currentYear, setCurrentYear] = useState("2026");

    const [admin, setAdmin] = useState(null);
    const [settings, setSettings] = useState({});
    const [loadingAccount, setLoadingAccount] = useState(true);

    /* LOAD ADMIN AND WEBSITE SETTINGS */

    useEffect(() => {
        if (pathname === "/admin/auth") {
            setLoadingAccount(false);
            return;
        }

        let cancelled = false;

        const loadAdminData = async () => {
            setLoadingAccount(true);

            const token = getToken();
            const storedAdmin = getStoredAdmin();

            if (storedAdmin && !cancelled) {
                setAdmin(storedAdmin);
            }

            const headers = {
                Accept: "application/json",
                ...(token
                    ? { Authorization: `Bearer ${token}` }
                    : {}),
            };

            const requests = await Promise.allSettled([
                fetch(`${API_URL}/api/site-settings`, {
                    method: "GET",
                    headers,
                    cache: "no-store",
                    credentials: "include",
                }),
                fetch(`${API_URL}/api/auth/me`, {
                    method: "GET",
                    headers,
                    cache: "no-store",
                    credentials: "include",
                }),
            ]);

            if (cancelled) return;

            /* WEBSITE SETTINGS */

            if (requests[0].status === "fulfilled") {
                try {
                    const response = requests[0].value;

                    if (response.ok) {
                        const json = await response.json();
                        const data = getResponseData(json);

                        if (!cancelled) {
                            setSettings(data);
                        }
                    } else {
                        console.error(
                            "Website settings request failed:",
                            response.status
                        );
                    }
                } catch (error) {
                    console.error("Website Settings Error:", error);
                }
            } else {
                console.error(
                    "Website Settings Error:",
                    requests[0].reason
                );
            }

            /* ADMIN USER */

            if (requests[1].status === "fulfilled") {
                try {
                    const response = requests[1].value;

                    if (response.ok) {
                        const json = await response.json();
                        const data = getResponseData(json);

                        if (!cancelled && data) {
                            setAdmin(data);

                            localStorage.setItem(
                                "admin_user",
                                JSON.stringify(data)
                            );
                        }
                    } else if (
                        response.status === 401 ||
                        response.status === 403
                    ) {
                        localStorage.removeItem("admin_user");
                        localStorage.removeItem("admin_token");
                        localStorage.removeItem("token");

                        document.cookie =
                            "admin_token=; path=/; max-age=0; SameSite=Lax";

                        if (!cancelled) {
                            router.replace("/admin/auth");
                        }
                    }
                } catch (error) {
                    console.error("Admin Profile Error:", error);
                }
            } else {
                console.error("Admin Profile Error:", requests[1].reason);
            }

            if (!cancelled) {
                setLoadingAccount(false);
            }
        };

        loadAdminData();

        return () => {
            cancelled = true;
        };
    }, [pathname, router]);

    /* YEAR */

    useEffect(() => {
        setCurrentYear(String(new Date().getFullYear()));
    }, []);

    /* MOBILE SIDEBAR */

    useEffect(() => {
        setMobileOpen(false);
    }, [pathname]);

    useEffect(() => {
        if (!mobileOpen) return;

        const handleEscape = (event) => {
            if (event.key === "Escape") setMobileOpen(false);
        };

        document.addEventListener("keydown", handleEscape);
        document.body.style.overflow = "hidden";

        return () => {
            document.removeEventListener("keydown", handleEscape);
            document.body.style.overflow = "";
        };
    }, [mobileOpen]);

    /* AUTH TOAST */

    useEffect(() => {
        const cookie = document.cookie
            .split("; ")
            .find((row) => row.startsWith("auth_toast="));

        if (!cookie) return;

        const message = decodeURIComponent(
            cookie.substring("auth_toast=".length)
        );

        if (message) {
            toast.error(message, { duration: 4000 });
        }

        document.cookie =
            "auth_toast=; path=/; max-age=0; SameSite=Lax";
    }, [pathname]);

    /* LOGOUT */

    const handleLogout = async () => {
        if (loggingOut) return;

        setLoggingOut(true);

        try {
            const token = getToken();

            if (API_URL) {
                const response = await fetch(
                    `${API_URL}/api/auth/logout`,
                    {
                        method: "POST",
                        headers: {
                            Accept: "application/json",
                            ...(token
                                ? {
                                      Authorization: `Bearer ${token}`,
                                  }
                                : {}),
                        },
                        credentials: "include",
                    }
                );

                if (!response.ok) {
                    console.error(
                        "Backend logout failed:",
                        response.status
                    );
                }
            }

            toast.success("Logged out successfully.", {
                duration: 2000,
            });
        } catch (error) {
            console.error("Logout Error:", error);
        } finally {
            document.cookie =
                "admin_token=; path=/; max-age=0; SameSite=Lax";

            document.cookie =
                "auth_toast=; path=/; max-age=0; SameSite=Lax";

            localStorage.removeItem("admin_token");
            localStorage.removeItem("admin_user");
            localStorage.removeItem("token");
            localStorage.removeItem("user");

            sessionStorage.removeItem("admin_token");
            sessionStorage.removeItem("admin_user");
            sessionStorage.removeItem("token");
            sessionStorage.removeItem("user");

            setAdmin(null);

            router.replace("/admin/auth");
        }
    };

    return (
        <>
            <Toaster
                position="top-right"
                reverseOrder={false}
                gutter={8}
                containerStyle={{
                    top: 20,
                    right: 20,
                    zIndex: 999999,
                }}
                toastOptions={{
                    duration: 3500,
                    style: {
                        background: "#29251F",
                        color: "#FFFFFF",
                        fontSize: "12px",
                        borderRadius: "10px",
                        padding: "12px 16px",
                        fontWeight: 500,
                        boxShadow: "0 8px 30px rgba(0,0,0,0.14)",
                    },
                    success: {
                        iconTheme: {
                            primary: "#16A34A",
                            secondary: "#FFFFFF",
                        },
                    },
                    error: {
                        iconTheme: {
                            primary: "#EF4444",
                            secondary: "#FFFFFF",
                        },
                    },
                }}
            />

            {pathname === "/admin/auth" ? (
                children
            ) : (
                <div className="flex h-dvh flex-col overflow-hidden bg-[#F7F6F2] font-sans text-[#191815]">
                    <Sidebar
                        mobileOpen={mobileOpen}
                        setMobileOpen={setMobileOpen}
                        pathname={pathname}
                        admin={admin}
                        settings={settings}
                    />

                    <div className="flex min-h-0 flex-1 flex-col overflow-hidden lg:pl-[255px]">
                        <Header
                            pathname={pathname}
                            setMobileOpen={setMobileOpen}
                            handleLogout={handleLogout}
                            loggingOut={loggingOut}
                            admin={admin}
                        />

                        <main className="mx-auto min-h-0 w-full max-w-[1800px] flex-1 overflow-y-auto overscroll-y-contain">
                            {children}
                        </main>

                        <footer className="z-20 shrink-0 border-t border-[#EAE5DE] bg-white px-4 py-3.5 sm:px-6 lg:px-8">
                            <div className="flex flex-col items-center justify-between gap-2 sm:flex-row">
                                <p className="text-center text-[10px] font-medium text-[#938C82]">
                                    © {currentYear}{" "}
                                    <span className="font-bold text-[#29251F]">
                                        {settings?.site_name ||
                                            settings?.website_name ||
                                            settings?.company_name ||
                                            "GlobalTechNext"}
                                    </span>
                                    . All rights reserved.
                                </p>

                                <div className="flex items-center gap-4">
                                    <Link
                                        href="/admin/support"
                                        className="text-[10px] font-medium text-[#938C82] transition hover:text-[#FF7200]"
                                    >
                                        Help & Support
                                    </Link>

                                    <span className="h-3 w-px bg-[#EAE5DE]" />

                                    <Link
                                        href="/admin/settings"
                                        className="text-[10px] font-medium text-[#938C82] transition hover:text-[#FF7200]"
                                    >
                                        Settings
                                    </Link>

                                    <span className="h-3 w-px bg-[#EAE5DE]" />

                                    <span className="flex items-center gap-1.5 text-[9px] font-semibold text-emerald-600">
                                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                                        System Operational
                                    </span>
                                </div>
                            </div>
                        </footer>
                    </div>
                </div>
            )}
        </>
    );
}
