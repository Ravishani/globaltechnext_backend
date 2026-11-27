
"use client";

import { useEffect, useRef, useState } from "react";
import { toast, Toaster } from "react-hot-toast";
import {
    IconMail,
    IconPhone,
    IconMapPin,
    IconArrowUpRight,
    IconSend,
    IconCheck,
    IconLoader2,
    IconMessageCircle,
    IconBrandWhatsapp,
    IconChevronDown,
    IconSearch,
    IconBriefcase,
    IconWorld,
    IconX,
    IconHeadset,
    IconShieldCheck,
    IconUser,
    IconBuilding,
    IconWallet,
} from "@tabler/icons-react";

const API_URL = (
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"
).replace(/\/+$/, "");

const initialForm = {
    name: "",
    email: "",
    phone: "",
    countryCode: "+91",
    company: "",
    service: "",
    budget: "",
    message: "",
};

const countries = [
    { name: "India", code: "+91", flag: "🇮🇳", min: 10, max: 10 },
    { name: "United States", code: "+1", flag: "🇺🇸", min: 10, max: 10 },
    { name: "United Kingdom", code: "+44", flag: "🇬🇧", min: 10, max: 10 },
    { name: "United Arab Emirates", code: "+971", flag: "🇦🇪", min: 9, max: 9 },
    { name: "Canada", code: "+1", flag: "🇨🇦", min: 10, max: 10 },
    { name: "Australia", code: "+61", flag: "🇦🇺", min: 9, max: 9 },
    { name: "Singapore", code: "+65", flag: "🇸🇬", min: 8, max: 8 },
    { name: "Saudi Arabia", code: "+966", flag: "🇸🇦", min: 9, max: 9 },
    { name: "Qatar", code: "+974", flag: "🇶🇦", min: 8, max: 8 },
    { name: "Germany", code: "+49", flag: "🇩🇪", min: 7, max: 11 },
];

const budgets = [
    "Below ₹10,000",
    "₹10,000 - ₹25,000",
    "₹25,000 - ₹50,000",
    "₹50,000 - ₹1,00,000",
    "₹1,00,000 - ₹5,00,000",
    "Above ₹5,00,000",
    "Not Decided Yet",
];

function getServiceName(service) {
    return (
        service?.name ||
        service?.title ||
        service?.serviceName ||
        service?.serviceTitle ||
        ""
    );
}

function getServiceId(service) {
    return service?._id || service?.id || service?.slug || getServiceName(service);
}

function InputGroup({ icon: Icon, label, required = false, children }) {
    return (
        <div className="min-w-0">
            <label className="mb-1.5 block text-[11px] font-semibold text-[#D7CEC5]">
                {label}
                {required && <span className="ml-1 text-[#FF9A50]">*</span>}
            </label>

            <div className="group flex min-h-[45px] items-center overflow-hidden rounded-lg border border-white/[0.12] bg-[#242322] transition-all duration-200 hover:border-white/20 focus-within:border-[#FF9A50]/70 focus-within:bg-[#292725] focus-within:ring-[3px] focus-within:ring-[#FF7A18]/10">
                <span className="flex h-[45px] w-[42px] shrink-0 items-center justify-center bg-white/[0.025] text-[#FF9A50] transition-colors group-focus-within:bg-[#FF7A18]/10">
                    <Icon size={17} stroke={1.7} />
                </span>
                {children}
            </div>
        </div>
    );
}

function ContactItem({ icon: Icon, title, value, href }) {
    return (
        <a
            href={href}
            target={href?.startsWith("http") ? "_blank" : undefined}
            rel={href?.startsWith("http") ? "noreferrer" : undefined}
            className="group flex min-w-0 items-center gap-3 rounded-lg border border-white/[0.08] bg-white/[0.035] p-3 transition-all hover:border-[#FF9A50]/35 hover:bg-white/[0.065]"
        >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#FF7A18]/10 text-[#FFAD72] transition group-hover:bg-[#FF7A18]/20">
                <Icon size={17} stroke={1.8} />
            </span>

            <span className="min-w-0 flex-1">
                <span className="block text-[9px] font-bold uppercase tracking-[1.3px] text-[#A69B90]">
                    {title}
                </span>
                <span className="mt-1 block break-words text-[12px] font-medium leading-5 text-[#F0EAE4] transition group-hover:text-[#FFB878]">
                    {value}
                </span>
            </span>

            <IconArrowUpRight
                size={15}
                className="shrink-0 text-white/30 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#FFAD62]"
            />
        </a>
    );
}

function ServiceDropdown({ services, value, onChange, disabled }) {
    const [open, setOpen] = useState(false);
    const [search, setSearch] = useState("");
    const wrapperRef = useRef(null);

    const selectedService = services.find(
        (service) => String(getServiceId(service)) === String(value)
    );

    const filteredServices = services.filter((service) =>
        getServiceName(service).toLowerCase().includes(search.toLowerCase())
    );

    useEffect(() => {
        function handleOutsideClick(event) {
            if (wrapperRef.current && !wrapperRef.current.contains(event.target)) {
                setOpen(false);
                setSearch("");
            }
        }

        function handleEscape(event) {
            if (event.key === "Escape") {
                setOpen(false);
                setSearch("");
            }
        }

        document.addEventListener("mousedown", handleOutsideClick);
        document.addEventListener("keydown", handleEscape);

        return () => {
            document.removeEventListener("mousedown", handleOutsideClick);
            document.removeEventListener("keydown", handleEscape);
        };
    }, []);

    return (
        <div ref={wrapperRef} className="relative min-w-0 flex-1">
            <button
                type="button"
                disabled={disabled}
                onClick={() => setOpen((previous) => !previous)}
                aria-expanded={open}
                className="flex h-[45px] w-full items-center justify-between gap-2 px-3 text-left text-[12px] outline-none disabled:cursor-not-allowed disabled:opacity-60"
            >
                <span className={`truncate ${selectedService ? "font-semibold text-white" : "text-[#948A81]"}`}>
                    {selectedService
                        ? getServiceName(selectedService)
                        : disabled
                            ? "Loading services..."
                            : "Choose a service"}
                </span>

                <IconChevronDown
                    size={16}
                    className={`shrink-0 text-[#A69B90] transition ${open ? "rotate-180 text-[#FF9A50]" : ""}`}
                />
            </button>

            {open && (
                <div className="absolute left-0 right-0 top-[calc(100%+8px)] z-50 w-full min-w-[190px] overflow-hidden rounded-xl border border-[#51443A] bg-[#292725] shadow-[0_18px_45px_rgba(0,0,0,0.45)]">
                    <div className="border-b border-white/10 bg-[#211F1D] p-2.5">
                        <div className="flex items-center gap-2 rounded-lg border border-white/10 bg-white/[0.04] px-3">
                            <IconSearch size={16} className="shrink-0 text-[#FF9A50]" />
                            <input
                                value={search}
                                onChange={(event) => setSearch(event.target.value)}
                                placeholder="Find your service..."
                                className="h-9 min-w-0 flex-1 bg-transparent text-[12px] text-white outline-none placeholder:text-[#948A81]"
                                autoFocus
                            />
                            {search && (
                                <button type="button" onClick={() => setSearch("")}>
                                    <IconX size={15} className="text-[#A69B90]" />
                                </button>
                            )}
                        </div>
                    </div>

                    <div className="max-h-[215px] overflow-y-auto p-1.5">
                        {filteredServices.length ? (
                            filteredServices.map((service) => {
                                const active =
                                    String(getServiceId(service)) === String(value);

                                return (
                                    <button
                                        type="button"
                                        key={getServiceId(service)}
                                        onClick={() => {
                                            onChange(String(getServiceId(service)));
                                            setOpen(false);
                                            setSearch("");
                                        }}
                                        className={`flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2.5 text-left text-[12px] transition ${
                                            active
                                                ? "bg-[#FF7A18]/15 font-semibold text-[#FFB77F]"
                                                : "text-[#E4DCD5] hover:bg-white/[0.06]"
                                        }`}
                                    >
                                        <span className="flex min-w-0 items-center gap-2.5">
                                            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#FF7A18]/10 text-[#FFAD72]">
                                                <IconBriefcase size={14} />
                                            </span>
                                            <span className="truncate">
                                                {getServiceName(service)}
                                            </span>
                                        </span>
                                        {active && <IconCheck size={16} />}
                                    </button>
                                );
                            })
                        ) : (
                            <p className="px-3 py-6 text-center text-[12px] text-[#A69B90]">
                                No matching services found.
                            </p>
                        )}
                    </div>

                    <div className="border-t border-white/10 bg-[#211F1D] px-3 py-2">
                        <p className="text-[10px] text-[#A69B90]">
                            {filteredServices.length} services available
                        </p>
                    </div>
                </div>
            )}
        </div>
    );
}

function PhoneField({ value, countryCode, onChange, onCountryChange }) {
    const [open, setOpen] = useState(false);
    const [search, setSearch] = useState("");
    const wrapperRef = useRef(null);

    const selectedCountry =
        countries.find((country) => country.code === countryCode) || countries[0];

    const filteredCountries = countries.filter((country) =>
        `${country.name} ${country.code}`.toLowerCase().includes(search.toLowerCase())
    );

    useEffect(() => {
        function closeDropdown(event) {
            if (wrapperRef.current && !wrapperRef.current.contains(event.target)) {
                setOpen(false);
                setSearch("");
            }
        }

        function handleEscape(event) {
            if (event.key === "Escape") {
                setOpen(false);
                setSearch("");
            }
        }

        document.addEventListener("mousedown", closeDropdown);
        document.addEventListener("keydown", handleEscape);

        return () => {
            document.removeEventListener("mousedown", closeDropdown);
            document.removeEventListener("keydown", handleEscape);
        };
    }, []);

    return (
        <div className="group flex min-h-[45px] w-full items-center overflow-visible rounded-lg border border-white/[0.12] bg-[#242322] transition-all hover:border-white/20 focus-within:border-[#FF9A50]/70 focus-within:bg-[#292725] focus-within:ring-[3px] focus-within:ring-[#FF7A18]/10">
            <span className="flex h-[45px] w-[42px] shrink-0 items-center justify-center bg-white/[0.025] text-[#FF9A50]">
                <IconPhone size={17} stroke={1.7} />
            </span>

            <div ref={wrapperRef} className="relative h-[45px] shrink-0">
                <button
                    type="button"
                    onClick={() => setOpen((previous) => !previous)}
                    aria-expanded={open}
                    className="flex h-full items-center gap-1.5 px-2 text-[11px] font-semibold text-[#E9E0D8] transition hover:bg-white/[0.05]"
                >
                    <span className="text-[17px] leading-none">{selectedCountry.flag}</span>
                    <span>{selectedCountry.code}</span>
                    <IconChevronDown
                        size={13}
                        className={`text-[#A69B90] transition ${open ? "rotate-180 text-[#FF9A50]" : ""}`}
                    />
                </button>

                {open && (
                    <div className="absolute left-0 top-[calc(100%+8px)] z-[60] w-[245px] max-w-[calc(100vw-40px)] overflow-hidden rounded-xl border border-[#51443A] bg-[#292725] shadow-[0_18px_45px_rgba(0,0,0,0.45)]">
                        <div className="border-b border-white/10 bg-[#211F1D] p-2">
                            <div className="flex items-center gap-2 rounded-lg border border-white/10 bg-white/[0.04] px-2.5">
                                <IconSearch size={15} className="text-[#FF9A50]" />
                                <input
                                    value={search}
                                    onChange={(event) => setSearch(event.target.value)}
                                    placeholder="Search country..."
                                    className="h-9 min-w-0 flex-1 bg-transparent text-[12px] text-white outline-none placeholder:text-[#948A81]"
                                    autoFocus
                                />
                            </div>
                        </div>

                        <div className="max-h-[190px] overflow-y-auto p-1.5">
                            {filteredCountries.map((country) => (
                                <button
                                    key={`${country.name}-${country.code}`}
                                    type="button"
                                    onClick={() => {
                                        onCountryChange(country);
                                        setOpen(false);
                                        setSearch("");
                                    }}
                                    className={`flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-[12px] transition hover:bg-white/[0.06] ${
                                        country.name === selectedCountry.name
                                            ? "bg-[#FF7A18]/15 font-semibold text-[#FFB77F]"
                                            : "text-[#E4DCD5]"
                                    }`}
                                >
                                    <span className="text-[17px]">{country.flag}</span>
                                    <span className="min-w-0 flex-1 truncate">
                                        {country.name}
                                    </span>
                                    <span className="text-[11px] text-[#A69B90]">
                                        {country.code}
                                    </span>
                                </button>
                            ))}
                        </div>
                    </div>
                )}
            </div>

            <input
                type="tel"
                inputMode="numeric"
                pattern="[0-9]*"
                value={value}
                onChange={(event) => {
                    const digits = event.target.value
                        .replace(/\D/g, "")
                        .slice(0, selectedCountry.max);
                    onChange(digits);
                }}
                placeholder={`${selectedCountry.max} digit number`}
                autoComplete="tel-national"
                maxLength={selectedCountry.max}
                required
                className="h-[45px] min-w-0 flex-1 bg-transparent px-3 text-[12px] tracking-wide text-white outline-none placeholder:text-[#948A81]"
            />
        </div>
    );
}

export default function ContactPage() {
    const [settings, setSettings] = useState(null);
    const [services, setServices] = useState([]);
    const [form, setForm] = useState(initialForm);
    const [loading, setLoading] = useState(true);
    const [servicesError, setServicesError] = useState(false);
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        let active = true;

        async function fetchPageData() {
            setLoading(true);

            const [settingsResult, servicesResult] = await Promise.allSettled([
                fetch(`${API_URL}/api/site-settings/public`).then(async (response) => {
                    if (!response.ok) throw new Error("Settings unavailable");
                    return response.json();
                }),
                fetch(`${API_URL}/api/services`).then(async (response) => {
                    if (!response.ok) throw new Error("Services unavailable");
                    return response.json();
                }),
            ]);

            if (!active) return;

            if (settingsResult.status === "fulfilled") {
                const result = settingsResult.value;
                setSettings(result?.settings || result?.data?.settings || null);
            }

            if (servicesResult.status === "fulfilled") {
                const result = servicesResult.value;

                const list = Array.isArray(result)
                    ? result
                    : Array.isArray(result?.services)
                        ? result.services
                        : Array.isArray(result?.data)
                            ? result.data
                            : Array.isArray(result?.data?.services)
                                ? result.data.services
                                : [];

                setServices(
                    list
                        .filter((item) => item?.status !== false)
                        .filter((item) => getServiceName(item))
                        .sort(
                            (a, b) =>
                                Number(a?.sortOrder || 0) -
                                Number(b?.sortOrder || 0)
                        )
                );

                setServicesError(false);
            } else {
                setServices([]);
                setServicesError(true);
            }

            setLoading(false);
        }

        fetchPageData();

        return () => {
            active = false;
        };
    }, []);

    const siteName = settings?.siteName || "GlobalTechNext";
    const email =
        settings?.email ||
        settings?.contactEmail ||
        "info@globaltechnext.com";
    const phone =
        settings?.phone ||
        settings?.contactNumber ||
        "+91 9555787844";
    const alternatePhone = settings?.alternatePhone || "";

    const address = [
        settings?.address,
        settings?.city,
        settings?.state,
        settings?.postalCode,
        settings?.country,
    ]
        .filter(Boolean)
        .join(", ");

    const whatsappNumber = (
        settings?.whatsapp ||
        settings?.whatsappNumber ||
        phone
    ).replace(/\D/g, "");

    const website = settings?.website || settings?.websiteUrl || "";

    const selectedCountry =
        countries.find((country) => country.code === form.countryCode) ||
        countries[0];

    const handleChange = (event) => {
        const { name, value } = event.target;
        setForm((previous) => ({ ...previous, [name]: value }));
    };

    const handleCountryChange = (country) => {
        setForm((previous) => ({
            ...previous,
            countryCode: country.code,
            phone: previous.phone.slice(0, country.max),
        }));
    };

    const handleSubmit = async (event) => {
        event.preventDefault();

        if (submitting) return;

        if (
            form.phone.length < selectedCountry.min ||
            form.phone.length > selectedCountry.max
        ) {
            toast.error(
                `Please enter a valid ${selectedCountry.name} phone number (${selectedCountry.min === selectedCountry.max ? selectedCountry.max : `${selectedCountry.min}-${selectedCountry.max}`} digits).`
            );
            return;
        }

        if (form.message.trim().length < 10) {
            toast.error("Please enter at least 10 characters in project details.");
            return;
        }

        if (form.message.trim().length > 1500) {
            toast.error("Your message cannot exceed 1500 characters.");
            return;
        }

        const selectedService = services.find(
            (item) => String(getServiceId(item)) === String(form.service)
        );

        if (!selectedService) {
            toast.error("Please select a valid service.");
            return;
        }

        setSubmitting(true);
        const toastId = toast.loading("Sending your enquiry...");

        try {
            const payload = {
                name: form.name.trim(),
                email: form.email.trim(),
                phone: form.phone,
                countryCode: form.countryCode,
                fullPhone: `${form.countryCode} ${form.phone}`,
                company: form.company.trim(),
                service: getServiceName(selectedService),
                serviceId: selectedService?._id || selectedService?.id || null,
                budget: form.budget,
                message: form.message.trim(),
            };

            const response = await fetch(`${API_URL}/api/contact`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Accept: "application/json",
                },
                body: JSON.stringify(payload),
            });

            const result = await response.json().catch(() => ({}));

            if (!response.ok || result.success === false) {
                throw new Error(
                    result.message ||
                    "Unable to submit your enquiry. Please try again."
                );
            }

            toast.success(
                result.message ||
                "Your enquiry has been submitted successfully!",
                { id: toastId }
            );

            setForm(initialForm);
        } catch (error) {
            console.error("Contact Form Error:", error);

            toast.error(
                error.message || "Something went wrong. Please try again.",
                { id: toastId }
            );
        } finally {
            setSubmitting(false);
        }
    };

    const inputClass =
        "h-[45px] min-w-0 flex-1 bg-transparent px-3 text-[12px] text-white outline-none placeholder:text-[#948A81]";

    return (
        <main className="min-h-screen overflow-hidden bg-[#171615] text-white">
            <Toaster
                position="top-right"
                toastOptions={{
                    duration: 3500,
                    style: {
                        background: "#292725",
                        color: "#fff",
                        border: "1px solid rgba(255,255,255,0.12)",
                        fontSize: "13px",
                    },
                    success: {
                        iconTheme: {
                            primary: "#22c55e",
                            secondary: "#fff",
                        },
                    },
                    error: {
                        iconTheme: {
                            primary: "#ef4444",
                            secondary: "#fff",
                        },
                    },
                }}
            />

            <section className="relative isolate overflow-hidden border-b border-white/[0.07] bg-[#171615]">
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-[#171615] via-[#252321] to-[#38251B]" />
                <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_85%_50%,rgba(255,122,24,0.15),transparent_48%)]" />
                <div className="pointer-events-none absolute -right-32 -top-40 h-[350px] w-[350px] rounded-full bg-[#FF7A18]/10 blur-[110px]" />
                <div className="pointer-events-none absolute -bottom-40 left-[20%] h-[300px] w-[300px] rounded-full bg-[#B66B3C]/10 blur-[100px]" />

                <div className="relative mx-auto max-w-[1320px] px-5 py-10 sm:px-7 sm:py-12 lg:px-10 lg:py-[58px]">
                    <div className="max-w-[720px]">
                        <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#FF9A50]/25 bg-[#FF7A18]/10 px-3 py-1.5 text-[10px] font-semibold tracking-wide text-[#FFB77F]">
                            <span className="h-1.5 w-1.5 rounded-full bg-[#FF8B38] shadow-[0_0_8px_#FF8B38]" />
                            Let's Start a Conversation
                        </div>

                        <p className="mb-3 text-[10px] font-bold uppercase tracking-[0.2em] text-[#FF9A50]">
                            We Are Ready To Help
                        </p>

                        <h1 className="text-[34px] font-black leading-[1.15] tracking-[-0.02em] text-white sm:text-[43px] lg:text-[50px]">
                            Let's Build Something{" "}
                            <span className="text-[#FF9A50]">
                                Great Together.
                            </span>
                        </h1>

                        <p className="mt-4 max-w-[570px] text-[13px] leading-[1.85] text-[#D7CEC5] sm:text-[14px]">
                            Have a project in mind? Tell us what you are planning.
                            Our team at {siteName} is ready to help turn your ideas
                            into meaningful digital solutions.
                        </p>

                        <p className="mt-2 max-w-[530px] text-[12px] leading-6 text-[#B7AAA0]">
                            From building scalable websites to simplifying digital
                            payments, we create solutions that help your business grow.
                        </p>

                        <div className="mt-6 flex flex-wrap gap-2.5">
                            <a
                                href="#contact-form"
                                className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-md bg-[#FF7A18] px-5 text-[12px] font-semibold text-white shadow-md shadow-orange-950/20 transition hover:bg-white hover:text-[#252321]"
                            >
                                Send an Enquiry
                                <IconArrowUpRight size={16} />
                            </a>

                            <a
                                href={`mailto:${email}`}
                                className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-md border border-white/20 bg-white/[0.05] px-5 text-[12px] font-semibold text-white transition hover:border-[#FF9A50] hover:bg-[#FF7A18]"
                            >
                                Let's Talk
                                <IconArrowUpRight size={16} />
                            </a>
                        </div>

                        <div className="mt-7 flex flex-wrap gap-x-5 gap-y-2 border-t border-white/10 pt-4">
                            {[
                                "Expert Guidance",
                                "Quick Response",
                                "Custom Solutions",
                            ].map((item) => (
                                <div
                                    key={item}
                                    className="flex items-center gap-2 text-[10px] font-medium text-[#D0C6BD]"
                                >
                                    <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[#FF7A18]/15 text-[#FF9A50]">
                                        <IconCheck size={11} />
                                    </span>
                                    {item}
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </section>

            <section className="relative overflow-hidden bg-[#1C1B19] px-5 py-9 sm:px-7 sm:py-12 lg:px-10 lg:py-14">
                <div className="pointer-events-none absolute -right-24 top-10 h-72 w-72 rounded-full bg-[#FF7A18]/[0.07] blur-[100px]" />
                <div className="pointer-events-none absolute -bottom-32 left-0 h-72 w-72 rounded-full bg-[#A95C32]/[0.07] blur-[100px]" />

                <div className="relative mx-auto grid max-w-[1320px] items-start gap-5 px-0 py-0 lg:grid-cols-[0.78fr_1.22fr] lg:gap-6">
                    <aside className="relative overflow-hidden rounded-xl border border-white/10 bg-gradient-to-br from-[#302B27] via-[#272421] to-[#211F1D] p-5 shadow-[0_25px_70px_rgba(0,0,0,0.25)] sm:p-6">
                        <div className="pointer-events-none absolute -right-20 -top-24 h-64 w-64 rounded-full bg-[#FF7A18]/15 blur-3xl" />
                        <div className="pointer-events-none absolute -bottom-24 -left-16 h-52 w-52 rounded-full bg-[#B85D2A]/10 blur-3xl" />

                        <div className="relative">
                            <span className="inline-flex items-center gap-2 rounded-full border border-[#FF9A50]/20 bg-[#FF7A18]/10 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[1.4px] text-[#FFB878]">
                                <IconHeadset size={15} />
                                Contact Information
                            </span>

                            <h2 className="mt-4 text-[25px] font-bold leading-tight tracking-[-0.7px] text-white">
                                Get in Touch
                                <span className="block text-[#FF9A50]">
                                    With Our Team.
                                </span>
                            </h2>

                            <p className="mt-2 max-w-[340px] text-[12px] leading-6 text-[#C0B5AA]">
                                Have a question or project idea? We would love to hear from you.
                            </p>
                        </div>

                        <div className="relative mt-6 space-y-2.5">
                            <ContactItem
                                icon={IconMail}
                                title="Email Address"
                                value={email}
                                href={`mailto:${email}`}
                            />

                            <ContactItem
                                icon={IconPhone}
                                title="Phone Number"
                                value={phone}
                                href={`tel:${phone.replace(/\s/g, "")}`}
                            />

                            {alternatePhone && (
                                <ContactItem
                                    icon={IconPhone}
                                    title="Alternate Phone"
                                    value={alternatePhone}
                                    href={`tel:${alternatePhone.replace(/\s/g, "")}`}
                                />
                            )}

                            {address && (
                                <ContactItem
                                    icon={IconMapPin}
                                    title="Office Address"
                                    value={address}
                                    href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`}
                                />
                            )}

                            {website && (
                                <ContactItem
                                    icon={IconWorld}
                                    title="Website"
                                    value={website}
                                    href={
                                        website.startsWith("http")
                                            ? website
                                            : `https://${website}`
                                    }
                                />
                            )}
                        </div>

                        {whatsappNumber && (
                            <a
                                href={`https://wa.me/${whatsappNumber}`}
                                target="_blank"
                                rel="noreferrer"
                                className="relative mt-4 flex min-h-[42px] items-center justify-center gap-2 rounded-lg bg-[#FF7A18] px-4 text-[11px] font-bold text-white shadow-[0_5px_18px_rgba(230,107,26,0.22)] transition hover:-translate-y-0.5 hover:bg-[#FF9345] hover:shadow-lg"
                            >
                                <IconBrandWhatsapp size={17} />
                                Chat With Us on WhatsApp
                                <IconArrowUpRight size={15} />
                            </a>
                        )}

                        <div className="relative mt-5 flex items-center gap-3 rounded-lg border border-white/10 bg-white/[0.04] p-3">
                            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#FF7A18]/15 text-[#FFB878]">
                                <IconShieldCheck size={19} />
                            </span>
                            <div>
                                <p className="text-[11px] font-bold text-white/90">
                                    Your Information Is Safe
                                </p>
                                <p className="mt-0.5 text-[10px] leading-4 text-[#B0A49A]">
                                    We respect your privacy and project details.
                                </p>
                            </div>
                        </div>

                        <div className="relative mt-5 flex items-center justify-between border-t border-white/10 pt-4">
                            <div>
                                <p className="text-[9px] font-semibold uppercase tracking-[1.3px] text-[#A69B90]">
                                    Your Technology Partner
                                </p>
                                <p className="mt-1 text-[13px] font-bold tracking-wide text-white">
                                    {siteName}
                                </p>
                            </div>
                            <span className="flex h-9 w-9 items-center justify-center rounded-full border border-[#FF7A18]/35 bg-[#FF7A18]/10 text-[#FFAD62]">
                                <IconArrowUpRight size={19} />
                            </span>
                        </div>
                    </aside>

                    <div
                        id="contact-form"
                        className="min-w-0 rounded-xl border border-white/[0.10] bg-[#242322] p-4 shadow-[0_25px_70px_rgba(0,0,0,0.22)] sm:p-6 lg:p-7"
                    >
                        <div className="mb-5 flex items-start justify-between gap-3">
                            <div>
                                <span className="text-[10px] font-bold uppercase tracking-[1.5px] text-[#FF9A50]">
                                    Send an Enquiry
                                </span>
                                <h2 className="mt-1.5 text-[21px] font-bold tracking-[-0.8px] text-white sm:text-[23px]">
                                    Tell Us About Your Project
                                </h2>
                                <p className="mt-1 text-[12px] text-[#B7AAA0]">
                                    Share a few details to get started.
                                </p>
                            </div>

                            <span className="hidden h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#FF7A18]/15 text-[#FF9A50] sm:flex">
                                <IconMessageCircle size={20} />
                            </span>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-3.5">
                            {/* Name and Email: 50%-50% on mobile */}
                            <div className="grid grid-cols-2 gap-2.5 sm:gap-3.5">
                                <InputGroup icon={IconUser} label="Full Name" required>
                                    <input
                                        type="text"
                                        name="name"
                                        value={form.name}
                                        onChange={handleChange}
                                        placeholder="Your name"
                                        autoComplete="name"
                                        maxLength={100}
                                        required
                                        className={inputClass}
                                    />
                                </InputGroup>

                                <InputGroup icon={IconMail} label="Email Address" required>
                                    <input
                                        type="email"
                                        name="email"
                                        value={form.email}
                                        onChange={handleChange}
                                        placeholder="Your email"
                                        autoComplete="email"
                                        maxLength={150}
                                        required
                                        className={inputClass}
                                    />
                                </InputGroup>
                            </div>

                            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 sm:gap-3.5">
                                <div className="min-w-0">
                                    <label className="mb-1.5 block text-[11px] font-semibold text-[#D7CEC5]">
                                        Phone Number <span className="ml-1 text-[#FF9A50]">*</span>
                                    </label>

                                    <PhoneField
                                        value={form.phone}
                                        countryCode={form.countryCode}
                                        onChange={(digits) =>
                                            setForm((previous) => ({
                                                ...previous,
                                                phone: digits,
                                            }))
                                        }
                                        onCountryChange={handleCountryChange}
                                    />

                                    <p className="mt-1 text-[9px] text-[#A69B90]">
                                        {selectedCountry.min === selectedCountry.max
                                            ? `${selectedCountry.max} digits required`
                                            : `${selectedCountry.min}-${selectedCountry.max} digits required`}
                                    </p>
                                </div>

                                <InputGroup icon={IconBuilding} label="Company Name">
                                    <input
                                        type="text"
                                        name="company"
                                        value={form.company}
                                        onChange={handleChange}
                                        placeholder="Company name (optional)"
                                        autoComplete="organization"
                                        maxLength={150}
                                        className={inputClass}
                                    />
                                </InputGroup>

                                <div className="min-w-0">
                                    <label className="mb-1.5 block text-[11px] font-semibold text-[#D7CEC5]">
                                        Interested Service <span className="ml-1 text-[#FF9A50]">*</span>
                                    </label>

                                    <div className="group flex min-h-[45px] items-center rounded-lg border border-white/[0.12] bg-[#242322] transition-all hover:border-white/20 focus-within:border-[#FF9A50]/70 focus-within:ring-[3px] focus-within:ring-[#FF7A18]/10">
                                        <span className="flex h-[45px] w-[42px] shrink-0 items-center justify-center rounded-l-lg bg-white/[0.025] text-[#FF9A50]">
                                            <IconBriefcase size={17} />
                                        </span>

                                        <ServiceDropdown
                                            services={services}
                                            value={form.service}
                                            onChange={(value) =>
                                                setForm((previous) => ({
                                                    ...previous,
                                                    service: value,
                                                }))
                                            }
                                            disabled={loading || services.length === 0}
                                        />
                                    </div>

                                    {servicesError && (
                                        <p className="mt-1.5 text-[10px] text-red-300">
                                            Unable to load services. Please refresh the page.
                                        </p>
                                    )}
                                </div>

                                <InputGroup icon={IconWallet} label="Estimated Budget">
                                    <select
                                        name="budget"
                                        value={form.budget}
                                        onChange={handleChange}
                                        className="h-[45px] min-w-0 flex-1 appearance-none bg-transparent px-3 text-[12px] text-[#E4DCD5] outline-none"
                                    >
                                        <option className="bg-[#292725]" value="">
                                            Select your budget
                                        </option>
                                        {budgets.map((budget) => (
                                            <option
                                                className="bg-[#292725]"
                                                key={budget}
                                                value={budget}
                                            >
                                                {budget}
                                            </option>
                                        ))}
                                    </select>
                                    <IconChevronDown
                                        size={15}
                                        className="mr-3 shrink-0 text-[#A69B90]"
                                    />
                                </InputGroup>
                            </div>

                            <div>
                                <label className="mb-1.5 block text-[11px] font-semibold text-[#D7CEC5]">
                                    Project Details <span className="ml-1 text-[#FF9A50]">*</span>
                                </label>

                                <div className="group overflow-hidden rounded-lg border border-white/[0.12] bg-[#242322] transition-all hover:border-white/20 focus-within:border-[#FF9A50]/70 focus-within:bg-[#292725] focus-within:ring-[3px] focus-within:ring-[#FF7A18]/10">
                                    <textarea
                                        name="message"
                                        value={form.message}
                                        onChange={handleChange}
                                        placeholder="Briefly describe your project and requirements..."
                                        rows={4}
                                        minLength={10}
                                        maxLength={1500}
                                        required
                                        className="min-h-[105px] w-full resize-y bg-transparent px-3.5 py-3 text-[12px] leading-5 text-white outline-none placeholder:text-[#948A81]"
                                    />
                                </div>

                                <div className="mt-1 flex justify-end">
                                    <span className="text-[10px] text-[#A69B90]">
                                        {form.message.length}/1500
                                    </span>
                                </div>
                            </div>

                            <div className="flex flex-col gap-3 border-t border-white/10 pt-4 sm:flex-row sm:items-center sm:justify-between">
                                <p className="max-w-[260px] text-[10px] leading-5 text-[#B0A49A]">
                                    Your information will only be used to respond to your enquiry.
                                </p>

                                <button
                                    type="submit"
                                    disabled={submitting || loading || services.length === 0}
                                    className="inline-flex min-h-[44px] w-full shrink-0 items-center justify-center gap-2 rounded-lg bg-[#FF7A18] px-6 py-2.5 text-[11px] font-bold text-white shadow-[0_5px_16px_rgba(255,122,24,0.18)] transition hover:-translate-y-0.5 hover:bg-[#FF9345] hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
                                >
                                    {submitting ? (
                                        <>
                                            <IconLoader2 size={16} className="animate-spin" />
                                            Sending...
                                        </>
                                    ) : (
                                        <>
                                            Send Enquiry
                                            <IconSend size={15} />
                                        </>
                                    )}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            </section>
        </main>
    );
}
