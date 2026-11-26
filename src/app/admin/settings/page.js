
"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";

import {
    IconSettings,
    IconDeviceFloppy,
    IconLoader2,
    IconRefresh,
    IconWorld,
    IconPhoto,
    IconMail,
    IconPhone,
    IconMapPin,
    IconBrandFacebook,
    IconBrandInstagram,
    IconBrandLinkedin,
    IconBrandYoutube,
    IconLayout,
    IconExternalLink,
    IconInfoCircle,
    IconCheck,
    IconUpload,
    IconX,
    IconTrash,
} from "@tabler/icons-react";

const getToken = () => {
    if (typeof document === "undefined") return null;

    const token = document.cookie
        .split("; ")
        .find((row) => row.startsWith("admin_token="))
        ?.substring("admin_token=".length);

    return token ? decodeURIComponent(token) : null;
};

const getApiUrl = () =>
    process.env.NEXT_PUBLIC_API_URL?.replace(/\/+$/, "");

const initialForm = {
    siteName: "GlobalTechNext",
    tagline: "Smart Digital Payment Solutions",
    logo: "",
    favicon: "",

    email: "info@globaltechnext.com",
    phone: "+91 9555787844",
    alternatePhone: "",
    contactDescription: "",

    address: "",
    city: "",
    state: "",
    country: "India",
    postalCode: "",

    facebook: "",
    instagram: "",
    linkedin: "",
    youtube: "",

    heroBadge: "Welcome to GlobalTechNext",
    heroTitle: "Smart Digital Solutions for Your Business",
    heroSubtitle: "Powering businesses with innovative technology.",
    heroDescription: "",
    heroParagraph: "",
    heroButtonText: "Explore Our Services",
    heroButtonLink: "/services",
    heroSecondaryButtonText: "Contact Us",
    heroSecondaryButtonLink: "/contact",

    aboutTitle: "Technology That Moves Your Business Forward",
    aboutDescription: "",
    aboutParagraph: "",
    footerDescription: "",
};

const socialFields = [
    {
        name: "facebook",
        label: "Facebook",
        icon: IconBrandFacebook,
        placeholder: "https://facebook.com/yourpage",
    },
    {
        name: "instagram",
        label: "Instagram",
        icon: IconBrandInstagram,
        placeholder: "https://instagram.com/yourpage",
    },
    {
        name: "linkedin",
        label: "LinkedIn",
        icon: IconBrandLinkedin,
        placeholder: "https://linkedin.com/company/yourpage",
    },
    {
        name: "youtube",
        label: "YouTube",
        icon: IconBrandYoutube,
        placeholder: "https://youtube.com/@yourchannel",
    },
];

function SectionHeading({ icon: Icon, title, description }) {
    return (
        <div className="flex items-start gap-3 border-b border-[#F0EAE3] pb-4">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#FFE3CF] bg-[#FFF0E5] text-[#FF7200]">
                <Icon size={18} stroke={1.8} />
            </div>

            <div>
                <h2 className="text-[13px] font-bold text-[#29251F]">
                    {title}
                </h2>
                <p className="mt-1 text-[10px] leading-5 text-[#999087]">
                    {description}
                </p>
            </div>
        </div>
    );
}

function Field({
    label,
    name,
    value,
    onChange,
    placeholder,
    type = "text",
    required = false,
    icon: Icon,
}) {
    return (
        <div>
            <label className="mb-1.5 block text-[10px] font-bold text-[#4A443D]">
                {label}
                {required && <span className="ml-1 text-red-500">*</span>}
            </label>

            <div className="relative">
                {Icon && (
                    <Icon
                        size={15}
                        className="absolute left-3 top-1/2 -translate-y-1/2 text-[#A69B8E]"
                    />
                )}

                <input
                    type={type}
                    name={name}
                    value={value || ""}
                    onChange={onChange}
                    placeholder={placeholder}
                    required={required}
                    className={`h-10 w-full rounded-lg border border-[#EAE3DA] bg-white pr-3 text-[11px] font-medium text-[#29251F] outline-none transition placeholder:font-normal placeholder:text-[#AAA196] focus:border-[#FF7200] focus:ring-2 focus:ring-[#FF7200]/10 ${
                        Icon ? "pl-9" : "pl-3"
                    }`}
                />
            </div>
        </div>
    );
}

function TextArea({
    label,
    name,
    value,
    onChange,
    placeholder,
    rows = 4,
}) {
    return (
        <div>
            <label className="mb-1.5 block text-[10px] font-bold text-[#4A443D]">
                {label}
            </label>

            <textarea
                name={name}
                value={value || ""}
                onChange={onChange}
                placeholder={placeholder}
                rows={rows}
                className="w-full resize-y rounded-lg border border-[#EAE3DA] bg-white px-3 py-2.5 text-[11px] font-medium leading-5 text-[#29251F] outline-none transition placeholder:font-normal placeholder:text-[#AAA196] focus:border-[#FF7200] focus:ring-2 focus:ring-[#FF7200]/10"
            />
        </div>
    );
}

function ImageUpload({
    label,
    name,
    file,
    currentImage,
    onChange,
    onRemove,
    apiUrl,
    description,
    accept = "image/png,image/jpeg,image/webp,image/svg+xml",
}) {
    const inputRef = useRef(null);

    const [preview, setPreview] = useState("");

    useEffect(() => {
        if (!file) {
            setPreview("");
            return;
        }

        const objectUrl = URL.createObjectURL(file);
        setPreview(objectUrl);

        return () => URL.revokeObjectURL(objectUrl);
    }, [file]);

    const imageUrl = preview || (
        currentImage
            ? currentImage.startsWith("http")
                ? currentImage
                : `${apiUrl}${currentImage.startsWith("/") ? "" : "/"}${currentImage}`
            : ""
    );

    return (
        <div>
            <label className="mb-2 block text-[10px] font-bold text-[#4A443D]">
                {label}
            </label>

            <div className="rounded-xl border border-dashed border-[#E4D9CC] bg-[#FCFAF7] p-4">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                    <div className="flex h-24 w-full shrink-0 items-center justify-center overflow-hidden rounded-lg border border-[#EAE3DA] bg-white p-3 sm:w-40">
                        {imageUrl ? (
                            <img
                                src={imageUrl}
                                alt={`${label} preview`}
                                className="max-h-full max-w-full object-contain"
                            />
                        ) : (
                            <div className="flex flex-col items-center gap-2 text-[#B7AA9B]">
                                <IconPhoto size={27} stroke={1.4} />
                                <span className="text-[9px]">No image selected</span>
                            </div>
                        )}
                    </div>

                    <div className="min-w-0 flex-1">
                        <p className="text-[11px] font-bold text-[#39332C]">
                            Upload {label}
                        </p>

                        <p className="mt-1 text-[9px] leading-5 text-[#999087]">
                            {description}
                        </p>

                        <div className="mt-3 flex flex-wrap items-center gap-2">
                            <input
                                ref={inputRef}
                                type="file"
                                accept={accept}
                                className="hidden"
                                onChange={(event) => {
                                    const selectedFile = event.target.files?.[0];

                                    if (selectedFile) {
                                        if (selectedFile.size > 3 * 1024 * 1024) {
                                            toast.error("Image size must be less than 3 MB.");
                                            event.target.value = "";
                                            return;
                                        }

                                        onChange(name, selectedFile);
                                    }
                                }}
                            />

                            <button
                                type="button"
                                onClick={() => inputRef.current?.click()}
                                className="inline-flex h-8 items-center gap-2 rounded-lg bg-[#FF7200] px-3 text-[10px] font-bold text-white transition hover:bg-[#E96500]"
                            >
                                <IconUpload size={14} />
                                Choose Image
                            </button>

                            {(file || currentImage) && (
                                <button
                                    type="button"
                                    onClick={() => {
                                        onRemove(name);

                                        if (inputRef.current) {
                                            inputRef.current.value = "";
                                        }
                                    }}
                                    className="inline-flex h-8 items-center gap-2 rounded-lg border border-red-200 bg-white px-3 text-[10px] font-semibold text-red-500 transition hover:bg-red-50"
                                >
                                    <IconTrash size={14} />
                                    Remove
                                </button>
                            )}
                        </div>

                        <p className="mt-2 truncate text-[9px] text-[#A39A8F]">
                            {file
                                ? file.name
                                : currentImage
                                    ? "Existing image"
                                    : "PNG, JPG, WEBP or SVG · Max 3 MB"}
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default function SiteSettingsPage() {
    const router = useRouter();

    const [formData, setFormData] = useState(initialForm);
    const [imageFiles, setImageFiles] = useState({
        logo: null,
        favicon: null,
    });
    const [removedImages, setRemovedImages] = useState({
        logo: false,
        favicon: false,
    });

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [lastSaved, setLastSaved] = useState("");

    const handleChange = (event) => {
        const { name, value } = event.target;

        setFormData((previous) => ({
            ...previous,
            [name]: value,
        }));
    };

    const handleImageChange = (name, file) => {
        setImageFiles((previous) => ({
            ...previous,
            [name]: file,
        }));

        setRemovedImages((previous) => ({
            ...previous,
            [name]: false,
        }));
    };

    const handleImageRemove = (name) => {
        setImageFiles((previous) => ({
            ...previous,
            [name]: null,
        }));

        setFormData((previous) => ({
            ...previous,
            [name]: "",
        }));

        setRemovedImages((previous) => ({
            ...previous,
            [name]: true,
        }));
    };

    const fetchSettings = useCallback(async () => {
        setLoading(true);
        setError("");

        try {
            const apiUrl = getApiUrl();
            const token = getToken();

            if (!apiUrl) {
                throw new Error("API URL is not configured.");
            }

            if (!token) {
                router.replace("/admin/auth");
                return;
            }

            const response = await fetch(
                `${apiUrl}/api/site-settings`,
                {
                    method: "GET",
                    headers: {
                        Authorization: `Bearer ${token}`,
                        Accept: "application/json",
                    },
                    cache: "no-store",
                }
            );

            const result = await response.json();

            if (response.status === 401) {
                router.replace("/admin/auth");
                return;
            }

            if (!response.ok || !result.success) {
                throw new Error(
                    result.message || "Unable to load site settings."
                );
            }

            const settings = result.settings || result.siteSettings || {};

            setFormData({
                ...initialForm,
                ...settings,
            });

            setImageFiles({
                logo: null,
                favicon: null,
            });

            setRemovedImages({
                logo: false,
                favicon: false,
            });
        } catch (err) {
            console.error("Site Settings Fetch Error:", err);
            setError(err.message || "Unable to load site settings.");
        } finally {
            setLoading(false);
        }
    }, [router]);

    useEffect(() => {
        fetchSettings();
    }, [fetchSettings]);

    const handleSubmit = async (event) => {
        event.preventDefault();

        if (saving) return;

        const apiUrl = getApiUrl();
        const token = getToken();

        if (!apiUrl || !token) {
            router.replace("/admin/auth");
            return;
        }

        if (!formData.siteName?.trim()) {
            toast.error("Please enter your website name.");
            return;
        }

        if (!formData.email?.trim()) {
            toast.error("Please enter your contact email.");
            return;
        }

        setSaving(true);

        try {
            const data = new FormData();

            Object.entries(formData).forEach(([key, value]) => {
                if (key === "logo" || key === "favicon") return;

                if (value !== null && value !== undefined) {
                    data.append(key, value);
                }
            });

            if (imageFiles.logo) {
                data.append("logo", imageFiles.logo);
            } else if (removedImages.logo) {
                data.append("removeLogo", "true");
            }

            if (imageFiles.favicon) {
                data.append("favicon", imageFiles.favicon);
            } else if (removedImages.favicon) {
                data.append("removeFavicon", "true");
            }

            const response = await fetch(
                `${apiUrl}/api/site-settings`,
                {
                    method: "PUT",
                    headers: {
                        Authorization: `Bearer ${token}`,
                        Accept: "application/json",
                    },
                    body: data,
                }
            );

            const result = await response.json();

            if (response.status === 401) {
                router.replace("/admin/auth");
                throw new Error(
                    "Your session has expired. Please login again."
                );
            }

            if (!response.ok || !result.success) {
                throw new Error(
                    result.message || "Unable to save site settings."
                );
            }

            const settings = result.settings || result.siteSettings;

            if (settings) {
                setFormData({
                    ...initialForm,
                    ...settings,
                });
            }

            setImageFiles({
                logo: null,
                favicon: null,
            });

            setRemovedImages({
                logo: false,
                favicon: false,
            });

            setLastSaved(
                new Date().toLocaleString("en-IN", {
                    dateStyle: "medium",
                    timeStyle: "short",
                })
            );

            toast.success("Website settings saved successfully.");
        } catch (err) {
            console.error("Site Settings Save Error:", err);
            toast.error(err.message || "Unable to save settings.");
        } finally {
            setSaving(false);
        }
    };

    const resetForm = async () => {
        const confirmed = window.confirm(
            "Reload saved settings? Any unsaved changes will be lost."
        );

        if (confirmed) {
            await fetchSettings();
            toast.success("Saved settings reloaded.");
        }
    };

    if (loading) {
        return (
            <div className="flex min-h-[400px] items-center justify-center">
                <div className="flex flex-col items-center gap-3">
                    <IconLoader2
                        size={28}
                        className="animate-spin text-[#FF7200]"
                    />
                    <p className="text-[11px] font-medium text-[#898075]">
                        Loading website settings...
                    </p>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-5 p-4 sm:p-5 lg:p-6">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#FFE3CF] bg-[#FFF0E5] text-[#FF7200]">
                        <IconSettings size={20} stroke={1.8} />
                    </div>

                    <div>
                        <h1 className="text-[18px] font-bold tracking-tight text-[#191815]">
                            Site Settings
                        </h1>
                        <p className="mt-0.5 text-[10px] text-[#8A8378]">
                            Manage your website identity, contact details and homepage content.
                        </p>
                    </div>
                </div>

                <div className="flex items-center gap-2">
                    <button
                        type="button"
                        onClick={resetForm}
                        disabled={saving}
                        className="inline-flex h-9 items-center justify-center gap-2 rounded-lg border border-[#E9E3DA] bg-white px-3 text-[10px] font-semibold text-[#625B51] transition hover:border-[#FF7200]/50 hover:bg-[#FFF8F3] hover:text-[#FF7200] disabled:opacity-50"
                    >
                        <IconRefresh size={15} />
                        Reload
                    </button>

                    <button
                        type="submit"
                        form="site-settings-form"
                        disabled={saving}
                        className="inline-flex h-9 items-center justify-center gap-2 rounded-lg bg-[#FF7200] px-4 text-[10px] font-bold text-white shadow-sm shadow-orange-200 transition hover:bg-[#E96500] disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        {saving ? (
                            <IconLoader2 size={15} className="animate-spin" />
                        ) : (
                            <IconDeviceFloppy size={15} />
                        )}
                        {saving ? "Saving..." : "Save Changes"}
                    </button>
                </div>
            </div>

            {error && (
                <div className="flex flex-col justify-between gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3 sm:flex-row sm:items-center">
                    <div className="flex items-center gap-2 text-red-600">
                        <IconInfoCircle size={17} />
                        <p className="text-[11px] font-medium">{error}</p>
                    </div>

                    <button
                        type="button"
                        onClick={fetchSettings}
                        className="text-left text-[10px] font-bold text-red-600 hover:underline"
                    >
                        Try Again
                    </button>
                </div>
            )}

            {lastSaved && (
                <div className="flex items-center gap-2 rounded-lg border border-green-200 bg-green-50 px-3 py-2.5 text-[10px] font-medium text-green-700">
                    <IconCheck size={15} />
                    Last saved: {lastSaved}
                </div>
            )}

            <form
                id="site-settings-form"
                onSubmit={handleSubmit}
                className="space-y-5"
            >
                <section className="rounded-xl border border-[#EAE5DD] bg-white p-4 shadow-[0_2px_10px_rgba(35,27,15,0.025)] sm:p-5">
                    <SectionHeading
                        icon={IconWorld}
                        title="Website Identity"
                        description="Manage your website name, logo, favicon and tagline."
                    />

                    <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <Field
                            label="Website Name"
                            name="siteName"
                            value={formData.siteName}
                            onChange={handleChange}
                            placeholder="GlobalTechNext"
                            required
                        />

                        <Field
                            label="Website Tagline"
                            name="tagline"
                            value={formData.tagline}
                            onChange={handleChange}
                            placeholder="Your website tagline"
                        />

                        <div className="sm:col-span-2">
                            <ImageUpload
                                label="Website Logo"
                                name="logo"
                                file={imageFiles.logo}
                                currentImage={removedImages.logo ? "" : formData.logo}
                                onChange={handleImageChange}
                                onRemove={handleImageRemove}
                                apiUrl={getApiUrl()}
                                description="Upload your website logo. Recommended: transparent PNG or WEBP."
                            />
                        </div>

                        <div className="sm:col-span-2">
                            <ImageUpload
                                label="Website Favicon"
                                name="favicon"
                                file={imageFiles.favicon}
                                currentImage={removedImages.favicon ? "" : formData.favicon}
                                onChange={handleImageChange}
                                onRemove={handleImageRemove}
                                apiUrl={getApiUrl()}
                                description="Upload your website favicon. Recommended: square PNG, WEBP or ICO."
                                accept="image/png,image/jpeg,image/webp,image/x-icon,image/vnd.microsoft.icon"
                            />
                        </div>
                    </div>
                </section>

                <section className="rounded-xl border border-[#EAE5DD] bg-white p-4 shadow-[0_2px_10px_rgba(35,27,15,0.025)] sm:p-5">
                    <SectionHeading
                        icon={IconPhone}
                        title="Contact Information"
                        description="These details can be displayed in your website header and footer."
                    />

                    <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <Field
                            label="Contact Email"
                            name="email"
                            type="email"
                            value={formData.email}
                            onChange={handleChange}
                            placeholder="info@example.com"
                            icon={IconMail}
                            required
                        />

                        <Field
                            label="Primary Phone"
                            name="phone"
                            value={formData.phone}
                            onChange={handleChange}
                            placeholder="+91 0000000000"
                            icon={IconPhone}
                        />

                        <Field
                            label="Alternate Phone"
                            name="alternatePhone"
                            value={formData.alternatePhone}
                            onChange={handleChange}
                            placeholder="Alternate contact number"
                            icon={IconPhone}
                        />

                        <div className="sm:col-span-2">
                            <TextArea
                                label="Contact Description"
                                name="contactDescription"
                                value={formData.contactDescription}
                                onChange={handleChange}
                                placeholder="Write a short description for your contact section..."
                                rows={3}
                            />
                        </div>
                    </div>
                </section>

                <section className="rounded-xl border border-[#EAE5DD] bg-white p-4 shadow-[0_2px_10px_rgba(35,27,15,0.025)] sm:p-5">
                    <SectionHeading
                        icon={IconMapPin}
                        title="Business Address"
                        description="Add your registered office or business location."
                    />

                    <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div className="sm:col-span-2">
                            <TextArea
                                label="Street Address"
                                name="address"
                                value={formData.address}
                                onChange={handleChange}
                                placeholder="Enter building, street, office or complete address..."
                                rows={3}
                            />
                        </div>

                        <Field
                            label="City"
                            name="city"
                            value={formData.city}
                            onChange={handleChange}
                            placeholder="Enter city"
                        />

                        <Field
                            label="State"
                            name="state"
                            value={formData.state}
                            onChange={handleChange}
                            placeholder="Enter state"
                        />

                        <Field
                            label="Country"
                            name="country"
                            value={formData.country}
                            onChange={handleChange}
                            placeholder="Enter country"
                        />

                        <Field
                            label="Postal Code"
                            name="postalCode"
                            value={formData.postalCode}
                            onChange={handleChange}
                            placeholder="Enter postal code"
                        />
                    </div>
                </section>

                <section className="rounded-xl border border-[#EAE5DD] bg-white p-4 shadow-[0_2px_10px_rgba(35,27,15,0.025)] sm:p-5">
                    <SectionHeading
                        icon={IconExternalLink}
                        title="Social Media Links"
                        description="Add your social media profile URLs. Empty fields will not be displayed on the website."
                    />

                    <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                        {socialFields.map((social) => {
                            const SocialIcon = social.icon;

                            return (
                                <div key={social.name}>
                                    <label className="mb-1.5 flex items-center gap-2 text-[10px] font-bold text-[#4A443D]">
                                        <SocialIcon
                                            size={15}
                                            className="text-[#FF7200]"
                                        />
                                        {social.label}
                                    </label>

                                    <input
                                        type="url"
                                        name={social.name}
                                        value={formData[social.name] || ""}
                                        onChange={handleChange}
                                        placeholder={social.placeholder}
                                        className="h-10 w-full rounded-lg border border-[#EAE3DA] bg-white px-3 text-[11px] font-medium text-[#29251F] outline-none transition placeholder:font-normal placeholder:text-[#AAA196] focus:border-[#FF7200] focus:ring-2 focus:ring-[#FF7200]/10"
                                    />
                                </div>
                            );
                        })}
                    </div>
                </section>

                <section className="rounded-xl border border-[#EAE5DD] bg-white p-4 shadow-[0_2px_10px_rgba(35,27,15,0.025)] sm:p-5">
                    <SectionHeading
                        icon={IconLayout}
                        title="Homepage Hero Section"
                        description="Control the main banner content displayed at the top of your homepage."
                    />

                    <div className="mt-5 space-y-4">
                        <Field
                            label="Hero Badge / Small Heading"
                            name="heroBadge"
                            value={formData.heroBadge}
                            onChange={handleChange}
                            placeholder="Welcome to GlobalTechNext"
                        />

                        <Field
                            label="Main Hero Heading"
                            name="heroTitle"
                            value={formData.heroTitle}
                            onChange={handleChange}
                            placeholder="Enter main homepage heading"
                            required
                        />

                        <Field
                            label="Hero Subtitle"
                            name="heroSubtitle"
                            value={formData.heroSubtitle}
                            onChange={handleChange}
                            placeholder="Enter short subtitle"
                        />

                        <TextArea
                            label="Hero Description"
                            name="heroDescription"
                            value={formData.heroDescription}
                            onChange={handleChange}
                            placeholder="Write the main hero section description..."
                            rows={4}
                        />

                        <TextArea
                            label="Additional Hero Paragraph"
                            name="heroParagraph"
                            value={formData.heroParagraph}
                            onChange={handleChange}
                            placeholder="Write an additional paragraph for your homepage hero section..."
                            rows={4}
                        />

                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                            <Field
                                label="Primary Button Text"
                                name="heroButtonText"
                                value={formData.heroButtonText}
                                onChange={handleChange}
                                placeholder="Explore Our Services"
                            />

                            <Field
                                label="Primary Button Link"
                                name="heroButtonLink"
                                value={formData.heroButtonLink}
                                onChange={handleChange}
                                placeholder="/services"
                            />

                            <Field
                                label="Secondary Button Text"
                                name="heroSecondaryButtonText"
                                value={formData.heroSecondaryButtonText}
                                onChange={handleChange}
                                placeholder="Contact Us"
                            />

                            <Field
                                label="Secondary Button Link"
                                name="heroSecondaryButtonLink"
                                value={formData.heroSecondaryButtonLink}
                                onChange={handleChange}
                                placeholder="/contact"
                            />
                        </div>
                    </div>
                </section>

                <section className="rounded-xl border border-[#EAE5DD] bg-white p-4 shadow-[0_2px_10px_rgba(35,27,15,0.025)] sm:p-5">
                    <SectionHeading
                        icon={IconInfoCircle}
                        title="Website Paragraphs & Footer Content"
                        description="Manage the introductory content and footer description used across your website."
                    />

                    <div className="mt-5 space-y-4">
                        <Field
                            label="About Section Heading"
                            name="aboutTitle"
                            value={formData.aboutTitle}
                            onChange={handleChange}
                            placeholder="Enter about section heading"
                        />

                        <TextArea
                            label="About Section Description"
                            name="aboutDescription"
                            value={formData.aboutDescription}
                            onChange={handleChange}
                            placeholder="Write your website about section description..."
                            rows={4}
                        />

                        <TextArea
                            label="Additional About Paragraph"
                            name="aboutParagraph"
                            value={formData.aboutParagraph}
                            onChange={handleChange}
                            placeholder="Write an additional paragraph..."
                            rows={4}
                        />

                        <TextArea
                            label="Footer Description"
                            name="footerDescription"
                            value={formData.footerDescription}
                            onChange={handleChange}
                            placeholder="Write a short description to display in your website footer..."
                            rows={3}
                        />
                    </div>
                </section>

                <div className="flex flex-col-reverse justify-between gap-3 rounded-xl border border-[#EAE5DD] bg-white p-4 sm:flex-row sm:items-center sm:px-5">
                    <p className="text-[10px] leading-5 text-[#999087]">
                        Save your changes to update your website settings.
                    </p>

                    <button
                        type="submit"
                        disabled={saving}
                        className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-[#FF7200] px-6 text-[10px] font-bold text-white shadow-sm shadow-orange-200 transition hover:bg-[#E96500] disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        {saving ? (
                            <IconLoader2 size={15} className="animate-spin" />
                        ) : (
                            <IconDeviceFloppy size={15} />
                        )}
                        {saving ? "Saving Settings..." : "Save Website Settings"}
                    </button>
                </div>
            </form>
        </div>
    );
}
