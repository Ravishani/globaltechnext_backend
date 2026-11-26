
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import toast, { Toaster } from "react-hot-toast";

import {
    IconLayoutDashboard,
    IconShieldCheck,
    IconChartBar,
    IconBolt,
    IconMail,
    IconLock,
    IconEye,
    IconEyeOff,
    IconArrowRight,
    IconLoader2,
    IconCheck,
    IconFingerprint,
    IconLockCheck,
    IconDeviceDesktopAnalytics,
} from "@tabler/icons-react";

export default function AdminLogin() {
    const router = useRouter();

    const [formData, setFormData] = useState({
        email: "",
        password: "",
    });

    const [showPassword, setShowPassword] = useState(false);
    const [remember, setRemember] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [currentYear, setCurrentYear] = useState("2026");

    const appName = "GlobalTechNext";

    // Authentication Toast
    useEffect(() => {
        const cookies = document.cookie.split("; ");

        const toastCookie = cookies.find((cookie) =>
            cookie.startsWith("auth_toast=")
        );

        if (toastCookie) {
            const message = decodeURIComponent(
                toastCookie.substring("auth_toast=".length)
            );

            toast.error(message);

            document.cookie =
                "auth_toast=; path=/; max-age=0; SameSite=Lax";
        }
    }, []);

    useEffect(() => {
        setCurrentYear(String(new Date().getFullYear()));
    }, []);

    const features = [
        {
            icon: IconChartBar,
            title: "Business Intelligence",
            description: "Meaningful insights for better decisions.",
        },
        {
            icon: IconShieldCheck,
            title: "Enterprise Security",
            description: "Your business data stays protected.",
        },
        {
            icon: IconBolt,
            title: "Centralized Management",
            description: "Your operations in one workspace.",
        },
    ];

    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }));

        setError("");
        setSuccess("");
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (loading) return;

        setError("");
        setSuccess("");

        const email = formData.email.trim().toLowerCase();
        const password = formData.password;

        if (!email || !password) {
            setError("Please enter your email and password.");
            return;
        }

        try {
            setLoading(true);

            const apiUrl = process.env.NEXT_PUBLIC_API_URL?.replace(
                /\/+$/,
                ""
            );

            if (!apiUrl) {
                throw new Error("API URL is not configured.");
            }

            const response = await fetch(`${apiUrl}/api/auth/login`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Accept: "application/json",
                },
                body: JSON.stringify({
                    email,
                    password,
                }),
            });

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(
                    data.message || "Invalid email or password."
                );
            }

            if (!data.token || !data.user) {
                throw new Error("Invalid authentication response.");
            }

            if (data.user.role !== "admin") {
                throw new Error("Access denied. Admin account required.");
            }

            if (data.user.status !== 1) {
                throw new Error("Your account is inactive.");
            }

            // Clear previous authentication data
            document.cookie =
                "admin_token=; path=/; max-age=0; SameSite=Lax";

            localStorage.removeItem("token");
            localStorage.removeItem("user");

            sessionStorage.removeItem("token");
            sessionStorage.removeItem("user");

            // Set token expiry
            const expiry = remember
                ? 30 * 24 * 60 * 60
                : 24 * 60 * 60;

            // Set cookie for Next.js Proxy
            document.cookie = [
                `admin_token=${encodeURIComponent(data.token)}`,
                "path=/",
                `max-age=${expiry}`,
                "SameSite=Lax",
            ].join("; ");

            // Save user information
            const storage = remember ? localStorage : sessionStorage;

            storage.setItem("token", data.token);
            storage.setItem("user", JSON.stringify(data.user));

            setSuccess("Login successful. Redirecting...");

            toast.success("Login successful!");

            window.location.replace("/admin/dashboard");

        } catch (err) {
            const message =
                err.message || "Something went wrong. Please try again.";

            setError(message);
            toast.error(message);

            document.cookie =
                "admin_token=; path=/; max-age=0; SameSite=Lax";

        } finally {
            setLoading(false);
        }
    };

    return (
        <main className="h-dvh w-full overflow-hidden bg-[#FDFCF9] font-sans text-[#191815]">

            {/* GLOBAL TOASTER */}
            <Toaster
                position="top-right"
                reverseOrder={false}
                toastOptions={{
                    duration: 4000,
                    style: {
                        background: "#151515",
                        color: "#fff",
                        fontSize: "13px",
                        borderRadius: "6px",
                        padding: "12px 16px",
                    },
                    success: {
                        iconTheme: {
                            primary: "#22C55E",
                            secondary: "#fff",
                        },
                    },
                    error: {
                        iconTheme: {
                            primary: "#EF4444",
                            secondary: "#fff",
                        },
                    },
                }}
            />

            <div className="grid h-full w-full grid-cols-1 lg:grid-cols-[1.03fr_0.97fr]">

                {/* LEFT BRANDING PANEL */}

                <section className="relative hidden h-full flex-col justify-between overflow-hidden bg-[#1B1A17] px-10 py-8 text-white lg:flex xl:px-16 xl:py-9 2xl:px-20">

                    <div className="pointer-events-none absolute -right-32 -top-40 h-[480px] w-[480px] rounded-full border border-white/[0.055]" />

                    <div className="pointer-events-none absolute -right-16 -top-24 h-[340px] w-[340px] rounded-full border border-white/[0.06]" />

                    <div className="pointer-events-none absolute -bottom-44 -left-36 h-[460px] w-[460px] rounded-full bg-[#FF7200]/10 blur-3xl" />

                    <div className="pointer-events-none absolute bottom-0 right-0 h-[300px] w-[300px] bg-[#FF7200]/[0.035] blur-[90px]" />

                    {/* BRAND HEADER */}

                    <div className="relative z-10 flex items-center gap-3">

                        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#FF7200] text-white shadow-lg shadow-[#FF7200]/20">
                            <IconLayoutDashboard size={22} stroke={1.8} />
                        </div>

                        <div>
                            <h1 className="text-[17px] font-bold tracking-tight text-white">
                                {appName}
                            </h1>

                            <p className="mt-0.5 text-[9px] font-semibold uppercase tracking-[2px] text-white/40">
                                Administration Portal
                            </p>
                        </div>

                    </div>

                    {/* MAIN BRAND CONTENT */}

                    <div className="relative z-10 my-auto max-w-[520px] py-8">

                        <div className="mb-6 inline-flex items-center gap-2.5 rounded-full border border-[#FF7200]/25 bg-[#FF7200]/10 px-3.5 py-2">

                            <span className="relative flex h-2 w-2">
                                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#FF7200] opacity-50" />
                                <span className="relative h-2 w-2 rounded-full bg-[#FF7200]" />
                            </span>

                            <span className="text-[10px] font-semibold uppercase tracking-[1.6px] text-[#FF9A4D]">
                                Your Digital Workspace
                            </span>

                        </div>

                        <h2 className="text-[34px] font-semibold leading-[1.2] tracking-tight text-white xl:text-[43px] 2xl:text-[48px]">
                            One platform.
                            <span className="block text-[#FF7200]">
                                Complete control.
                            </span>
                        </h2>

                        <p className="mt-5 max-w-[390px] text-[12px] leading-[1.9] text-white/50 xl:text-[13px]">
                            Simplify your business operations with a
                            centralized administration system built
                            for efficiency, security and growth.
                        </p>

                        {/* FEATURE CARDS */}

                        <div className="mt-9 space-y-3">

                            {features.map((feature, index) => {
                                const FeatureIcon = feature.icon;

                                return (
                                    <div
                                        key={index}
                                        className="group flex items-center gap-3.5 rounded-lg border border-white/[0.07] bg-white/[0.025] px-3.5 py-3 transition-all duration-200 hover:border-[#FF7200]/25 hover:bg-white/[0.045]"
                                    >

                                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#FF7200]/10 text-[#FF7200] transition-colors group-hover:bg-[#FF7200] group-hover:text-white">
                                            <FeatureIcon size={19} stroke={1.7} />
                                        </div>

                                        <div className="min-w-0">
                                            <h3 className="text-[12px] font-semibold text-white/90">
                                                {feature.title}
                                            </h3>

                                            <p className="mt-0.5 text-[10px] text-white/40">
                                                {feature.description}
                                            </p>
                                        </div>

                                        <IconArrowRight
                                            size={16}
                                            className="ml-auto shrink-0 text-white/20 transition-all group-hover:translate-x-1 group-hover:text-[#FF7200]"
                                        />

                                    </div>
                                );
                            })}

                        </div>

                        {/* MINI STATS */}

                        <div className="mt-8 flex items-center gap-7 border-t border-white/10 pt-6">

                            <div>
                                <div className="flex items-center gap-1.5 text-[12px] font-semibold text-white">
                                    <IconShieldCheck size={15} className="text-[#FF7200]" />
                                    Protected
                                </div>

                                <p className="mt-1 text-[9px] text-white/40">
                                    Secure environment
                                </p>
                            </div>

                            <div className="h-7 w-px bg-white/10" />

                            <div>
                                <div className="flex items-center gap-1.5 text-[12px] font-semibold text-white">
                                    <IconDeviceDesktopAnalytics size={15} className="text-[#FF7200]" />
                                    Centralized
                                </div>

                                <p className="mt-1 text-[9px] text-white/40">
                                    One control panel
                                </p>
                            </div>

                        </div>

                    </div>

                    {/* LEFT FOOTER */}

                    <div className="relative z-10 flex items-center justify-between border-t border-white/10 pt-4">

                        <p className="text-[10px] text-white/35">
                            © {currentYear} {appName}
                        </p>

                        <div className="flex items-center gap-1.5 text-[10px] text-white/45">
                            <IconShieldCheck size={14} className="text-[#FF7200]" />
                            Secure Administration
                        </div>

                    </div>

                </section>

                {/* RIGHT LOGIN PANEL */}

                <section className="relative flex h-full min-h-0 flex-col justify-between overflow-hidden bg-[#FDFCF9] px-5 py-5 sm:px-9 sm:py-6 xl:px-14 2xl:px-20">

                    <div className="pointer-events-none absolute -right-40 -top-40 h-[420px] w-[420px] rounded-full bg-[#FF7200]/[0.035] blur-3xl" />

                    <div className="pointer-events-none absolute -bottom-40 -left-40 h-[350px] w-[350px] rounded-full bg-[#FF7200]/[0.025] blur-3xl" />

                    {/* MOBILE BRAND */}

                    <div className="relative z-10 flex items-center gap-2.5 lg:hidden">

                        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#FF7200] text-white">
                            <IconLayoutDashboard size={20} />
                        </div>

                        <div>
                            <h1 className="text-[15px] font-bold text-[#191815]">
                                {appName}
                            </h1>

                            <p className="text-[9px] font-semibold uppercase tracking-[1.8px] text-[#8A8378]">
                                Administration Portal
                            </p>
                        </div>

                    </div>

                    {/* LOGIN CONTENT */}

                    <div className="relative z-10 flex min-h-0 flex-1 items-center justify-center">

                        <div className="w-full max-w-[380px]">

                            <div className="mb-7">

                                <div className="mb-5 flex h-10 w-10 items-center justify-center rounded-lg border border-[#FF7200]/15 bg-[#FF7200]/10 text-[#FF7200]">
                                    <IconFingerprint size={22} stroke={1.7} />
                                </div>

                                <div className="mb-1.5 text-[10px] font-bold uppercase tracking-[2px] text-[#FF7200]">
                                    Welcome Back
                                </div>

                                <h2 className="text-[25px] font-bold tracking-tight text-[#191815] sm:text-[27px]">
                                    Sign in to your account
                                </h2>

                                <p className="mt-2 text-[12px] leading-5 text-[#8A8378]">
                                    Enter your credentials to access your
                                    administration dashboard.
                                </p>

                            </div>

                            {/* ERROR MESSAGE */}

                            {error && (
                                <div className="mb-4 flex items-start gap-2.5 rounded-md border border-red-200 bg-red-50 px-3.5 py-3 text-[11px] leading-5 text-red-600">
                                    <IconLock size={16} className="mt-0.5 shrink-0" />
                                    <p>{error}</p>
                                </div>
                            )}

                            {/* SUCCESS MESSAGE */}

                            {success && (
                                <div className="mb-4 flex items-center gap-2.5 rounded-md border border-green-200 bg-green-50 px-3.5 py-3 text-[11px] text-green-700">
                                    <IconCheck size={16} className="shrink-0" />
                                    <p>{success}</p>
                                </div>
                            )}

                            {/* LOGIN FORM */}

                            <form onSubmit={handleSubmit} className="space-y-4">

                                {/* EMAIL */}

                                <div>

                                    <label
                                        htmlFor="email"
                                        className="mb-1.5 block text-[11px] font-semibold text-[#191815]"
                                    >
                                        Email Address
                                    </label>

                                    <div className="group relative">

                                        <IconMail
                                            size={17}
                                            stroke={1.7}
                                            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#8A8378] transition-colors group-focus-within:text-[#FF7200]"
                                        />

                                        <input
                                            id="email"
                                            name="email"
                                            type="email"
                                            autoComplete="username"
                                            placeholder="name@example.com"
                                            value={formData.email}
                                            onChange={handleChange}
                                            required
                                            className="h-[45px] w-full rounded-md border border-[#E5DED4] bg-[#FBFAF7] pl-10 pr-3 text-[12px] text-[#191815] outline-none transition-all placeholder:text-[#AAA398] hover:border-[#CEC4B7] focus:border-[#FF7200] focus:bg-white focus:ring-[3px] focus:ring-[#FF7200]/10"
                                        />

                                    </div>

                                </div>

                                {/* PASSWORD */}

                                <div>

                                    <label
                                        htmlFor="password"
                                        className="mb-1.5 block text-[11px] font-semibold text-[#191815]"
                                    >
                                        Password
                                    </label>

                                    <div className="group relative">

                                        <IconLock
                                            size={17}
                                            stroke={1.7}
                                            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#8A8378] transition-colors group-focus-within:text-[#FF7200]"
                                        />

                                        <input
                                            id="password"
                                            name="password"
                                            type={showPassword ? "text" : "password"}
                                            autoComplete="current-password"
                                            placeholder="Enter your password"
                                            value={formData.password}
                                            onChange={handleChange}
                                            required
                                            className="h-[45px] w-full rounded-md border border-[#E5DED4] bg-[#FBFAF7] pl-10 pr-10 text-[12px] text-[#191815] outline-none transition-all placeholder:text-[#AAA398] hover:border-[#CEC4B7] focus:border-[#FF7200] focus:bg-white focus:ring-[3px] focus:ring-[#FF7200]/10"
                                        />

                                        <button
                                            type="button"
                                            onClick={() => setShowPassword(!showPassword)}
                                            aria-label={showPassword ? "Hide password" : "Show password"}
                                            className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#8A8378] transition-colors hover:text-[#FF7200]"
                                        >
                                            {showPassword ? (
                                                <IconEyeOff size={17} />
                                            ) : (
                                                <IconEye size={17} />
                                            )}
                                        </button>

                                    </div>

                                </div>

                                {/* REMEMBER ME */}

                                <div className="flex items-center justify-between gap-3 pt-0.5">

                                    <label className="flex cursor-pointer items-center gap-2">
                                        <input
                                            type="checkbox"
                                            checked={remember}
                                            onChange={(e) => setRemember(e.target.checked)}
                                            className="h-3.5 w-3.5 cursor-pointer rounded border-[#E5DED4] accent-[#FF7200] focus:ring-[#FF7200]"
                                        />

                                        <span className="text-[10px] font-medium text-[#8A8378]">
                                            Remember me
                                        </span>
                                    </label>

                                    <a
                                        href="/admin/auth/forgot-password"
                                        className="text-[10px] font-semibold text-[#FF7200] transition-colors hover:text-[#E85F00]"
                                    >
                                        Forgot Password?
                                    </a>

                                </div>

                                {/* SUBMIT BUTTON */}

                                <button
                                    type="submit"
                                    disabled={loading}
                                    className="group relative flex h-[46px] w-full items-center justify-center gap-2 overflow-hidden rounded-md bg-[#FF7200] px-4 text-[12px] font-semibold text-white shadow-md shadow-[#FF7200]/15 transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#E85F00] hover:shadow-lg hover:shadow-[#FF7200]/20 active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-60"
                                >

                                    {loading ? (
                                        <>
                                            <IconLoader2 size={17} className="animate-spin" />
                                            Signing In...
                                        </>
                                    ) : (
                                        <>
                                            Sign In to Dashboard
                                            <IconArrowRight
                                                size={17}
                                                className="transition-transform duration-200 group-hover:translate-x-1"
                                            />
                                        </>
                                    )}

                                </button>

                            </form>

                            {/* SECURITY INFORMATION */}

                            <div className="mt-6 flex items-center gap-3 rounded-lg border border-[#E5DED4] bg-[#FBFAF7] px-3.5 py-3">

                                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-[#FF7200]/10 text-[#FF7200]">
                                    <IconLockCheck size={17} stroke={1.7} />
                                </div>

                                <div className="min-w-0">
                                    <h3 className="text-[10px] font-semibold text-[#191815]">
                                        Secure Admin Access
                                    </h3>

                                    <p className="mt-0.5 text-[9px] leading-4 text-[#8A8378]">
                                        Protected access for authorized administrators.
                                    </p>
                                </div>

                                <IconShieldCheck
                                    size={17}
                                    className="ml-auto shrink-0 text-[#FF7200]"
                                />

                            </div>

                        </div>

                    </div>

                    {/* RIGHT FOOTER */}

                    <div className="relative z-10 flex flex-col items-center justify-between gap-2 border-t border-[#E5DED4] pt-3 sm:flex-row">

                        <p className="text-[9px] text-[#8A8378]">
                            © {currentYear} {appName}. All rights reserved.
                        </p>

                        <div className="flex items-center gap-1.5 text-[9px] text-[#8A8378]">
                            <IconShieldCheck size={13} className="text-[#FF7200]" />
                            Secure Administration
                        </div>

                    </div>

                </section>

            </div>

        </main>
    );
}
