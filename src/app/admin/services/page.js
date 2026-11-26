
"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import Swal from "sweetalert2";

import {
    IconPlus,
    IconPencil,
    IconTrash,
    IconRefresh,
    IconAlertCircle,
    IconX,
    IconDeviceFloppy,
    IconLoader2,
    IconCategory,
    IconCode,
    IconDeviceDesktop,
    IconPalette,
    IconBriefcase,
    IconWorld,
    IconRocket,
    IconStack2,
    IconSettings,
    IconBrush,
    IconLayout,
    IconCamera,
    IconExternalLink,
    IconListDetails,
    IconStar,
    IconTarget,
    IconChartBar,
    IconAward,
    IconBulb,
    IconShieldCheck,
    IconFileText,
    IconQuestionMark,
    IconRoute,
    IconBrandGoogle,
    IconUpload,
    IconDeviceMobile,
    IconWorldWww,
    IconSparkles,
    IconPhoto,
    IconEye,
    IconCircleCheck,
    IconLayersIntersect,
} from "@tabler/icons-react";

import DataTable from "../DataTable";

const getToken = () => {
    if (typeof document === "undefined") return null;

    const token = document.cookie
        .split("; ")
        .find((row) => row.startsWith("admin_token="))
        ?.substring("admin_token=".length);

    return token ? decodeURIComponent(token) : null;
};

const getApiUrl = () =>
    (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000")
        .replace(/\/+$/, "")
        .replace(/\/api$/, "");

const API_URL = getApiUrl();

const swalTheme = {
    confirmButtonColor: "#FF7200",
    cancelButtonColor: "#EAE3DA",
    buttonsStyling: true,
};

const ICON_OPTIONS = [
    { value: "IconCode", label: "Code", component: IconCode },
    { value: "IconDeviceDesktop", label: "Desktop", component: IconDeviceDesktop },
    { value: "IconPalette", label: "Palette", component: IconPalette },
    { value: "IconBriefcase", label: "Business", component: IconBriefcase },
    { value: "IconWorld", label: "Website", component: IconWorld },
    { value: "IconRocket", label: "Rocket", component: IconRocket },
    { value: "IconStack2", label: "Layers", component: IconStack2 },
    { value: "IconSettings", label: "Settings", component: IconSettings },
    { value: "IconBrush", label: "Design", component: IconBrush },
    { value: "IconLayout", label: "Layout", component: IconLayout },
    { value: "IconCamera", label: "Camera", component: IconCamera },
    { value: "IconCategory", label: "Category", component: IconCategory },
    { value: "IconTarget", label: "Target", component: IconTarget },
    { value: "IconAward", label: "Award", component: IconAward },
    { value: "IconChartBar", label: "Analytics", component: IconChartBar },
    { value: "IconDeviceMobile", label: "Mobile", component: IconDeviceMobile },
    { value: "IconShieldCheck", label: "Security", component: IconShieldCheck },
];

const makeSlug = (value = "") =>
    String(value)
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "");

const getId = (item) =>
    item?.id || item?._id || "";

const getImageUrl = (image) => {
    if (!image || typeof image !== "string") return "";

    if (/^(https?:\/\/|blob:|data:)/i.test(image)) return image;

    return `${API_URL}${image.startsWith("/") ? "" : "/"}${image}`;
};

const getServiceIcon = (name) =>
    ICON_OPTIONS.find((item) => item.value === name)?.component || IconCode;

const isActiveStatus = (value) =>
    value === true ||
    value === 1 ||
    value === "1" ||
    value === "true" ||
    value === "Active";

const createItem = (type) => {
    const defaults = {
        features: {
            title: "",
            description: "",
            icon: "IconCheck",
        },
        benefits: {
            title: "",
            description: "",
            icon: "IconStar",
        },
        process: {
            title: "",
            description: "",
            duration: "",
        },
        faqs: {
            question: "",
            answer: "",
        },
    };

    return {
        id: `${Date.now()}-${Math.random()}`,
        ...defaults[type],
    };
};

const initialForm = {
    name: "",
    slug: "",
    categoryId: "",
    tagline: "",
    shortDescription: "",
    description: "",
    icon: "IconCode",

    image: null,
    bannerImage: null,
    ogImage: null,

    imageAlt: "",
    bannerAlt: "",

    link: "",
    status: "1",
    sortOrder: "0",
    featured: false,
    publishedAt: "",

    features: [],
    benefits: [],
    process: [],
    technologies: [],
    faqs: [],

    metaTitle: "",
    metaDescription: "",
    focusKeyword: "",
    keywords: "",
    canonicalUrl: "",
    ogTitle: "",
    ogDescription: "",

    ctaTitle: "",
    ctaDescription: "",
    ctaButtonText: "Get Started",
    ctaButtonUrl: "/contact",

    removeImage: false,
    removeBannerImage: false,
    removeOgImage: false,
};

const parseTechnologies = (value) => {
    let items = value;

    if (typeof items === "string") {
        try {
            items = JSON.parse(items);
        } catch {
            items = items.split(",");
        }
    }

    if (!Array.isArray(items)) {
        items = items && typeof items === "object"
            ? Object.values(items)
            : [];
    }

    return items
        .map((item) => {
            if (typeof item === "string" || typeof item === "number") {
                return String(item).trim();
            }

            if (item && typeof item === "object") {
                const directValue =
                    item.name ||
                    item.value ||
                    item.title;

                if (directValue) {
                    return String(directValue).trim();
                }

                const keys = Object.keys(item);

                if (
                    keys.length &&
                    keys.every((key) => /^\d+$/.test(key))
                ) {
                    return keys
                        .sort((a, b) => Number(a) - Number(b))
                        .map((key) => item[key])
                        .join("")
                        .trim();
                }
            }

            return "";
        })
        .filter(Boolean);
};

const normalizeObjectArray = (value, type) => {
    let items = value;

    if (typeof items === "string") {
        try {
            items = JSON.parse(items);
        } catch {
            items = [];
        }
    }

    if (!Array.isArray(items)) return [];

    return items.map((item, index) => ({
        ...item,
        id: item?.id || item?._id || `${type}-${index}-${Math.random()}`,
    }));
};

const normalizeService = (item) => {
    const category =
        item.categoryId && typeof item.categoryId === "object"
            ? item.categoryId
            : item.category;

    return {
        ...initialForm,
        ...item,

        id: getId(item),

        categoryId:
            typeof item.categoryId === "object"
                ? getId(item.categoryId)
                : item.categoryId || item.category?._id || "",

        categoryName:
            item.categoryName ||
            category?.name ||
            "",

        status: isActiveStatus(item.status) ? "Active" : "Inactive",

        featured:
            item.featured === true ||
            item.featured === "true" ||
            item.featured === 1,

        sortOrder: String(item.sortOrder ?? 0),

        technologies: parseTechnologies(item.technologies),

        features: normalizeObjectArray(item.features, "feature"),
        benefits: normalizeObjectArray(item.benefits, "benefit"),
        process: normalizeObjectArray(item.process, "process"),
        faqs: normalizeObjectArray(item.faqs, "faq"),

        image: item.image || "",
        bannerImage: item.bannerImage || "",
        ogImage: item.ogImage || "",

        publishedAt: item.publishedAt || "",
    };
};

function SectionHeading({ icon: Icon, title, description, number }) {
    return (
        <div className="flex items-start gap-3 border-b border-[#EEE8E0] pb-4">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#FFE1CB] bg-[#FFF2E8] text-[#FF7200]">
                <Icon size={19} stroke={1.8} />
            </div>

            <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-[13px] font-bold text-[#29251F]">
                        {title}
                    </h3>

                    {number && (
                        <span className="rounded-md bg-[#FFF0E5] px-2 py-0.5 text-[9px] font-bold text-[#E96800]">
                            {number}
                        </span>
                    )}
                </div>

                <p className="mt-1 text-[10px] leading-5 text-[#968C80]">
                    {description}
                </p>
            </div>
        </div>
    );
}

function Field({ label, required, hint, children }) {
    return (
        <div className="min-w-0">
            <label className="mb-1.5 block text-[10px] font-bold tracking-wide text-[#514A41]">
                {label}
                {required && <span className="ml-1 text-red-500">*</span>}
            </label>

            {children}

            {hint && (
                <p className="mt-1.5 text-[9px] leading-4 text-[#A39A8F]">
                    {hint}
                </p>
            )}
        </div>
    );
}

function TextInput({
    value,
    onChange,
    placeholder,
    type = "text",
    maxLength,
    min,
    name,
    disabled = false,
}) {
    return (
        <input
            type={type}
            name={name}
            value={value ?? ""}
            onChange={onChange}
            placeholder={placeholder}
            maxLength={maxLength}
            min={min}
            disabled={disabled}
            className="h-10 w-full rounded-lg border border-[#E8E1D8] bg-white px-3 text-[11px] font-medium text-[#29251F] outline-none transition placeholder:font-normal placeholder:text-[#AAA196] hover:border-[#D8CBBE] focus:border-[#FF7200] focus:ring-2 focus:ring-[#FF7200]/10 disabled:cursor-not-allowed disabled:bg-[#F7F5F2]"
        />
    );
}

function TextArea({
    value,
    onChange,
    placeholder,
    rows = 3,
    maxLength,
}) {
    return (
        <textarea
            value={value ?? ""}
            onChange={onChange}
            placeholder={placeholder}
            rows={rows}
            maxLength={maxLength}
            className="w-full resize-y rounded-lg border border-[#E8E1D8] bg-white px-3 py-2.5 text-[11px] font-medium leading-5 text-[#29251F] outline-none transition placeholder:font-normal placeholder:text-[#AAA196] hover:border-[#D8CBBE] focus:border-[#FF7200] focus:ring-2 focus:ring-[#FF7200]/10"
        />
    );
}

function SelectInput({ value, onChange, name, children }) {
    return (
        <select
            name={name}
            value={value ?? ""}
            onChange={onChange}
            className="h-10 w-full rounded-lg border border-[#E8E1D8] bg-white px-3 text-[11px] font-semibold text-[#39332C] outline-none transition hover:border-[#D8CBBE] focus:border-[#FF7200] focus:ring-2 focus:ring-[#FF7200]/10"
        >
            {children}
        </select>
    );
}

export default function ServicesPage() {
    const router = useRouter();

    const imageInputRef = useRef(null);
    const bannerInputRef = useRef(null);
    const ogInputRef = useRef(null);
    const objectUrls = useRef([]);

    const [services, setServices] = useState([]);
    const [categories, setCategories] = useState([]);

    const [loading, setLoading] = useState(true);
    const [categoryLoading, setCategoryLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [deleting, setDeleting] = useState(false);
    const [error, setError] = useState("");

    const [modalOpen, setModalOpen] = useState(false);
    const [editingService, setEditingService] = useState(null);

    const [formData, setFormData] = useState({ ...initialForm });

    const [previews, setPreviews] = useState({
        image: "",
        bannerImage: "",
        ogImage: "",
    });

    const [slugManuallyEdited, setSlugManuallyEdited] = useState(false);
    const [technologyInput, setTechnologyInput] = useState("");

    const clearObjectUrls = useCallback(() => {
        objectUrls.current.forEach((url) => URL.revokeObjectURL(url));
        objectUrls.current = [];
    }, []);

    useEffect(() => {
        return () => clearObjectUrls();
    }, [clearObjectUrls]);

    const fetchCategories = useCallback(async () => {
        setCategoryLoading(true);

        try {
            const token = getToken();

            if (!token) {
                router.replace("/admin/auth");
                return;
            }

            const response = await fetch(`${API_URL}/api/categories`, {
                headers: {
                    Authorization: `Bearer ${token}`,
                    Accept: "application/json",
                },
                cache: "no-store",
            });

            const result = await response.json();

            if (response.status === 401) {
                router.replace("/admin/auth");
                return;
            }

            if (!response.ok || !result.success) {
                throw new Error(result.message || "Unable to load categories.");
            }

            const list =
                result.categories ||
                result.data?.categories ||
                result.data ||
                [];

            setCategories(Array.isArray(list) ? list : []);
        } catch (err) {
            toast.error(err.message || "Unable to load categories.");
        } finally {
            setCategoryLoading(false);
        }
    }, [router]);

    const fetchServices = useCallback(async () => {
        setLoading(true);
        setError("");

        try {
            const token = getToken();

            if (!token) {
                router.replace("/admin/auth");
                return;
            }

            const response = await fetch(`${API_URL}/api/services`, {
                headers: {
                    Authorization: `Bearer ${token}`,
                    Accept: "application/json",
                },
                cache: "no-store",
            });

            const result = await response.json();

            if (response.status === 401) {
                router.replace("/admin/auth");
                return;
            }

            if (!response.ok || !result.success) {
                throw new Error(result.message || "Unable to load services.");
            }

            const list =
                result.services ||
                result.data?.services ||
                result.data ||
                [];

            setServices(
                Array.isArray(list)
                    ? list.map(normalizeService)
                    : []
            );
        } catch (err) {
            setError(err.message || "Something went wrong.");
        } finally {
            setLoading(false);
        }
    }, [router]);

    useEffect(() => {
        fetchCategories();
        fetchServices();
    }, [fetchCategories, fetchServices]);

    const resetForm = () => {
        clearObjectUrls();

        setFormData({ ...initialForm });

        setPreviews({
            image: "",
            bannerImage: "",
            ogImage: "",
        });

        setSlugManuallyEdited(false);
        setTechnologyInput("");

        [imageInputRef, bannerInputRef, ogInputRef].forEach((ref) => {
            if (ref.current) ref.current.value = "";
        });
    };

    const openAddModal = () => {
        setEditingService(null);
        resetForm();
        setModalOpen(true);
    };

    const handleEdit = (service) => {
        clearObjectUrls();

        const normalized = normalizeService(service);

        setEditingService(normalized);

        setFormData({
            ...initialForm,
            ...normalized,
            status: normalized.status === "Active" ? "1" : "0",
            image: null,
            bannerImage: null,
            ogImage: null,
            technologies: parseTechnologies(normalized.technologies),
            features: normalizeObjectArray(normalized.features, "feature"),
            benefits: normalizeObjectArray(normalized.benefits, "benefit"),
            process: normalizeObjectArray(normalized.process, "process"),
            faqs: normalizeObjectArray(normalized.faqs, "faq"),
            removeImage: false,
            removeBannerImage: false,
            removeOgImage: false,
        });

        setPreviews({
            image: getImageUrl(normalized.image),
            bannerImage: getImageUrl(normalized.bannerImage),
            ogImage: getImageUrl(normalized.ogImage),
        });

        setSlugManuallyEdited(true);
        setTechnologyInput("");
        setModalOpen(true);
    };

    const closeModal = () => {
        if (saving) return;

        setModalOpen(false);
        setEditingService(null);
        resetForm();
    };

    const handleInputChange = (event) => {
        const { name, value } = event.target;

        setFormData((previous) => {
            const updated = {
                ...previous,
                [name]: value,
            };

            if (name === "name" && !slugManuallyEdited) {
                updated.slug = makeSlug(value);
            }

            return updated;
        });

        if (name === "slug") {
            setSlugManuallyEdited(true);
        }
    };

    const toggleFeatured = () => {
        setFormData((previous) => ({
            ...previous,
            featured: !previous.featured,
        }));
    };

    const handleImage = (event, field) => {
        const file = event.target.files?.[0];

        if (!file) return;

        const allowed = [
            "image/jpeg",
            "image/png",
            "image/webp",
        ];

        if (!allowed.includes(file.type)) {
            toast.error("Only JPG, PNG and WEBP images are allowed.");
            event.target.value = "";
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            toast.error("Image size must be less than 5MB.");
            event.target.value = "";
            return;
        }

        const oldPreview = previews[field];

        if (oldPreview?.startsWith("blob:")) {
            URL.revokeObjectURL(oldPreview);
            objectUrls.current = objectUrls.current.filter(
                (url) => url !== oldPreview
            );
        }

        const url = URL.createObjectURL(file);
        objectUrls.current.push(url);

        const removeKey =
            field === "image"
                ? "removeImage"
                : field === "bannerImage"
                    ? "removeBannerImage"
                    : "removeOgImage";

        setFormData((previous) => ({
            ...previous,
            [field]: file,
            [removeKey]: false,
        }));

        setPreviews((previous) => ({
            ...previous,
            [field]: url,
        }));
    };

    const removeImage = (field) => {
        const removeKey =
            field === "image"
                ? "removeImage"
                : field === "bannerImage"
                    ? "removeBannerImage"
                    : "removeOgImage";

        const oldPreview = previews[field];

        if (oldPreview?.startsWith("blob:")) {
            URL.revokeObjectURL(oldPreview);
            objectUrls.current = objectUrls.current.filter(
                (url) => url !== oldPreview
            );
        }

        setFormData((previous) => ({
            ...previous,
            [field]: null,
            [removeKey]: true,
        }));

        setPreviews((previous) => ({
            ...previous,
            [field]: "",
        }));

        const ref =
            field === "image"
                ? imageInputRef
                : field === "bannerImage"
                    ? bannerInputRef
                    : ogInputRef;

        if (ref.current) ref.current.value = "";
    };

    const updateListItem = (type, id, field, value) => {
        setFormData((previous) => ({
            ...previous,
            [type]: previous[type].map((item) =>
                item.id === id
                    ? { ...item, [field]: value }
                    : item
            ),
        }));
    };

    const addListItem = (type) => {
        setFormData((previous) => ({
            ...previous,
            [type]: [
                ...previous[type],
                createItem(type),
            ],
        }));
    };

    const removeListItem = (type, id) => {
        setFormData((previous) => ({
            ...previous,
            [type]: previous[type].filter(
                (item) => item.id !== id
            ),
        }));
    };

    const addTechnology = () => {
        const value = technologyInput.trim();

        if (!value) return;

        const alreadyExists = formData.technologies.some(
            (item) =>
                String(item).toLowerCase() === value.toLowerCase()
        );

        if (alreadyExists) {
            toast.error("Technology already added.");
            return;
        }

        setFormData((previous) => ({
            ...previous,
            technologies: [
                ...previous.technologies,
                value,
            ],
        }));

        setTechnologyInput("");
    };

    const removeTechnology = (value) => {
        setFormData((previous) => ({
            ...previous,
            technologies: previous.technologies.filter(
                (item) => item !== value
            ),
        }));
    };

    const handleSubmit = async (event) => {
        event.preventDefault();

        if (saving) return;

        const token = getToken();

        if (!token) {
            router.replace("/admin/auth");
            return;
        }

        const name = String(formData.name || "").trim();
        const slug = makeSlug(formData.slug || name);

        if (!name || !slug) {
            toast.error("Please enter a valid service name and slug.");
            return;
        }

        if (formData.metaTitle.length > 70) {
            toast.error("Meta title must not exceed 70 characters.");
            return;
        }

        if (formData.metaDescription.length > 170) {
            toast.error("Meta description must not exceed 170 characters.");
            return;
        }

        if (
            formData.sortOrder !== "" &&
            Number(formData.sortOrder) < 0
        ) {
            toast.error("Sort order cannot be negative.");
            return;
        }

        const payload = new FormData();

        const simpleFields = [
            "name",
            "slug",
            "categoryId",
            "tagline",
            "shortDescription",
            "description",
            "icon",
            "link",
            "imageAlt",
            "bannerAlt",
            "metaTitle",
            "metaDescription",
            "focusKeyword",
            "keywords",
            "canonicalUrl",
            "ogTitle",
            "ogDescription",
            "ctaTitle",
            "ctaDescription",
            "ctaButtonText",
            "ctaButtonUrl",
            "sortOrder",
            "publishedAt",
        ];

        simpleFields.forEach((key) => {
            payload.append(
                key,
                key === "name"
                    ? name
                    : key === "slug"
                        ? slug
                        : String(formData[key] ?? "")
            );
        });

        payload.append(
            "status",
            formData.status === "1" ? "true" : "false"
        );

        payload.append(
            "featured",
            String(Boolean(formData.featured))
        );

        const objectArrayFields = [
            "features",
            "benefits",
            "process",
            "faqs",
        ];

        objectArrayFields.forEach((key) => {
            const cleanItems = (formData[key] || []).map(
                ({ id, _id, ...item }) => item
            );

            payload.append(
                key,
                JSON.stringify(cleanItems)
            );
        });

        const cleanTechnologies = parseTechnologies(
            formData.technologies
        );

        payload.append(
            "technologies",
            JSON.stringify(cleanTechnologies)
        );

        ["image", "bannerImage", "ogImage"].forEach((key) => {
            if (
                typeof File !== "undefined" &&
                formData[key] instanceof File
            ) {
                payload.append(key, formData[key]);
            }
        });

        [
            "removeImage",
            "removeBannerImage",
            "removeOgImage",
        ].forEach((key) => {
            payload.append(
                key,
                String(Boolean(formData[key]))
            );
        });

        setSaving(true);

        try {
            const isEditing = Boolean(editingService);

            const serviceId = editingService?.id || editingService?._id;

            const response = await fetch(
                isEditing
                    ? `${API_URL}/api/services/${serviceId}`
                    : `${API_URL}/api/services`,
                {
                    method: isEditing ? "PUT" : "POST",
                    headers: {
                        Authorization: `Bearer ${token}`,
                        Accept: "application/json",
                    },
                    body: payload,
                }
            );

            const result = await response.json();

            if (response.status === 401) {
                router.replace("/admin/auth");
                throw new Error("Session expired. Please login again.");
            }

            if (!response.ok || !result.success) {
                throw new Error(
                    result.message || "Unable to save service."
                );
            }

            toast.success(
                isEditing
                    ? "Service updated successfully."
                    : "Service created successfully."
            );

            setModalOpen(false);
            setEditingService(null);
            resetForm();

            await fetchServices();
        } catch (err) {
            console.error("Save Service Error:", err);
            toast.error(err.message || "Something went wrong.");
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async (service) => {
        if (deleting) return;

        const confirmation = await Swal.fire({
            ...swalTheme,
            title: "Delete Service?",
            text: `Are you sure you want to delete ${service.name}? This action cannot be undone.`,
            icon: "warning",
            showCancelButton: true,
            confirmButtonText: "Yes, Delete",
            cancelButtonText: "Cancel",
            reverseButtons: true,
        });

        if (!confirmation.isConfirmed) return;

        setDeleting(true);

        try {
            const token = getToken();

            if (!token) {
                router.replace("/admin/auth");
                return;
            }

            const response = await fetch(
                `${API_URL}/api/services/${service.id}`,
                {
                    method: "DELETE",
                    headers: {
                        Authorization: `Bearer ${token}`,
                        Accept: "application/json",
                    },
                }
            );

            const result = await response.json();

            if (!response.ok || !result.success) {
                throw new Error(
                    result.message || "Unable to delete service."
                );
            }

            setServices((previous) =>
                previous.filter(
                    (item) => item.id !== service.id
                )
            );

            toast.success("Service deleted successfully.");
        } catch (err) {
            toast.error(err.message || "Unable to delete service.");
        } finally {
            setDeleting(false);
        }
    };

    const handleBulkDelete = async (selectedServices) => {
        if (!selectedServices.length || deleting) return;

        const confirmation = await Swal.fire({
            ...swalTheme,
            title: "Delete Selected Services?",
            text: `You are about to delete ${selectedServices.length} services.`,
            icon: "warning",
            showCancelButton: true,
            confirmButtonText: "Yes, Delete All",
            cancelButtonText: "Cancel",
            reverseButtons: true,
        });

        if (!confirmation.isConfirmed) return;

        setDeleting(true);

        try {
            const token = getToken();

            if (!token) {
                router.replace("/admin/auth");
                return;
            }

            const results = await Promise.allSettled(
                selectedServices.map(async (service) => {
                    const response = await fetch(
                        `${API_URL}/api/services/${service.id}`,
                        {
                            method: "DELETE",
                            headers: {
                                Authorization: `Bearer ${token}`,
                                Accept: "application/json",
                            },
                        }
                    );

                    const result = await response.json();

                    if (!response.ok || !result.success) {
                        throw new Error(
                            `${service.name}: ${result.message || "Delete failed"}`
                        );
                    }

                    return service.id;
                })
            );

            const successfulIds = results
                .filter((item) => item.status === "fulfilled")
                .map((item) => item.value);

            const failedCount = results.length - successfulIds.length;
            const ids = new Set(successfulIds);

            setServices((previous) =>
                previous.filter((item) => !ids.has(item.id))
            );

            if (successfulIds.length) {
                toast.success(
                    `${successfulIds.length} services deleted successfully.`
                );
            }

            if (failedCount) {
                toast.error(`${failedCount} services could not be deleted.`);
            }

            if (failedCount) {
                await fetchServices();
            }
        } catch (err) {
            toast.error(err.message || "Unable to delete services.");
            await fetchServices();
        } finally {
            setDeleting(false);
        }
    };

    const columns = useMemo(
        () => [
            {
                accessorKey: "name",
                header: "Service",
                cell: ({ row }) => {
                    const service = row.original;
                    const ServiceIcon = getServiceIcon(service.icon);

                    return (
                        <div className="flex min-w-[220px] items-center gap-3">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[#FFE0CA] bg-[#FFF0E5] text-[#FF7200]">
                                {service.image ? (
                                    <img
                                        src={getImageUrl(service.image)}
                                        alt={service.imageAlt || service.name}
                                        className="h-full w-full object-cover"
                                    />
                                ) : (
                                    <ServiceIcon size={19} />
                                )}
                            </div>

                            <div className="min-w-0">
                                <p className="truncate text-[11px] font-bold text-[#29251F]">
                                    {service.name}
                                </p>

                                <p className="mt-0.5 truncate text-[9px] text-[#999087]">
                                    /{service.slug}
                                </p>
                            </div>
                        </div>
                    );
                },
            },
            {
                accessorKey: "categoryName",
                header: "Category",
                cell: ({ row }) => {
                    const service = row.original;

                    const category = categories.find(
                        (item) =>
                            String(getId(item)) === String(service.categoryId)
                    );

                    return (
                        <span className="rounded-md border border-[#F0DFD1] bg-[#FFF9F4] px-2.5 py-1 text-[9px] font-semibold text-[#756D62]">
                            {category?.name || service.categoryName || "Direct Service"}
                        </span>
                    );
                },
            },
            {
                accessorKey: "shortDescription",
                header: "Description",
                cell: ({ getValue }) => (
                    <p className="max-w-[220px] truncate text-[10px] text-[#756D62]">
                        {getValue() || "—"}
                    </p>
                ),
            },
            {
                accessorKey: "featured",
                header: "Featured",
                cell: ({ getValue }) => (
                    <span className={`text-[9px] font-semibold ${
                        getValue()
                            ? "text-[#FF7200]"
                            : "text-[#999087]"
                    }`}>
                        {getValue() ? "★ Featured" : "Standard"}
                    </span>
                ),
            },
            {
                accessorKey: "status",
                header: "Status",
                cell: ({ getValue }) => {
                    const active = getValue() === "Active";

                    return (
                        <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[9px] font-semibold ${
                            active
                                ? "border-green-200 bg-green-50 text-green-700"
                                : "border-red-200 bg-red-50 text-red-600"
                        }`}>
                            <span className="h-1.5 w-1.5 rounded-full bg-current" />
                            {getValue()}
                        </span>
                    );
                },
            },
            {
                id: "actions",
                header: "Actions",
                enableSorting: false,
                cell: ({ row }) => (
                    <div className="flex items-center gap-1.5">
                        {row.original.link && (
                            <a
                                href={row.original.link}
                                target="_blank"
                                rel="noreferrer"
                                title="Open service"
                                className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#F0DFD1] bg-white text-[#81796F] transition hover:bg-blue-50 hover:text-blue-600"
                            >
                                <IconExternalLink size={14} />
                            </a>
                        )}

                        <button
                            type="button"
                            onClick={() => handleEdit(row.original)}
                            title="Edit service"
                            className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#F0DFD1] bg-white text-[#81796F] transition hover:bg-[#FFF0E4] hover:text-[#FF7200]"
                        >
                            <IconPencil size={14} />
                        </button>

                        <button
                            type="button"
                            onClick={() => handleDelete(row.original)}
                            disabled={deleting}
                            title="Delete service"
                            className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#F0DFD1] bg-white text-[#81796F] transition hover:bg-red-50 hover:text-red-600 disabled:opacity-40"
                        >
                            <IconTrash size={14} />
                        </button>
                    </div>
                ),
            },
        ],
        [categories, deleting]
    );

    const exportColumns = useMemo(
        () => [
            { header: "ID", accessor: "id" },
            { header: "Service", accessor: "name" },
            { header: "Category", accessor: "categoryName" },
            { header: "Slug", accessor: "slug" },
            { header: "Description", accessor: "shortDescription" },
            { header: "Meta Title", accessor: "metaTitle" },
            { header: "Focus Keyword", accessor: "focusKeyword" },
            { header: "Status", accessor: "status" },
            { header: "Featured", accessor: "featured" },
        ],
        []
    );

    const activeServices = services.filter(
        (item) => item.status === "Active"
    ).length;

    const inactiveServices = services.length - activeServices;

    const activeCategories = categories.filter(
        (item) => isActiveStatus(item.status)
    );

    const stats = [
        {
            title: "Total Services",
            value: services.length,
            icon: IconListDetails,
            color: "text-[#FF7200]",
            bg: "bg-[#FFF0E5]",
            detail: "All created services",
        },
        {
            title: "Active Services",
            value: activeServices,
            icon: IconCircleCheck,
            color: "text-green-600",
            bg: "bg-green-50",
            detail: "Currently published",
        },
        {
            title: "Inactive Services",
            value: inactiveServices,
            icon: IconEye,
            color: "text-red-500",
            bg: "bg-red-50",
            detail: "Hidden from website",
        },
        {
            title: "Featured Services",
            value: services.filter((item) => item.featured).length,
            icon: IconStar,
            color: "text-amber-600",
            bg: "bg-amber-50",
            detail: "Highlighted services",
        },
    ];

    const uploadBox = (field, title, description, ref, wide = false) => (
        <Field label={title} hint={description}>
            <div className={`group relative overflow-hidden rounded-xl border border-dashed border-[#E5D8CA] bg-[#FFFAF5] transition hover:border-[#FF7200] ${
                wide ? "h-44" : "h-36"
            }`}>
                {previews[field] ? (
                    <div className="relative h-full">
                        <img
                            src={previews[field]}
                            alt={title}
                            className="h-full w-full object-cover"
                        />

                        <div className="absolute inset-0 bg-black/0 transition group-hover:bg-black/10" />

                        <button
                            type="button"
                            onClick={() => removeImage(field)}
                            className="absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-lg bg-white text-red-500 shadow-md transition hover:bg-red-50"
                        >
                            <IconTrash size={14} />
                        </button>

                        <label className="absolute bottom-2 left-2 cursor-pointer rounded-md bg-black/65 px-3 py-1.5 text-[9px] font-semibold text-white transition hover:bg-[#FF7200]">
                            Change Image
                            <input
                                ref={ref}
                                type="file"
                                accept="image/png,image/jpeg,image/webp"
                                onChange={(event) => handleImage(event, field)}
                                className="hidden"
                            />
                        </label>
                    </div>
                ) : (
                    <label className="flex h-full cursor-pointer flex-col items-center justify-center gap-2 text-[#B5A99B] transition hover:bg-[#FFF4E9]">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-[#FF7200] shadow-sm">
                            <IconUpload size={20} />
                        </div>

                        <span className="text-[10px] font-bold text-[#766B5F]">
                            Upload {title}
                        </span>

                        <span className="text-[9px]">
                            JPG, PNG, WEBP · Max 5MB
                        </span>

                        <input
                            ref={ref}
                            type="file"
                            accept="image/png,image/jpeg,image/webp"
                            onChange={(event) => handleImage(event, field)}
                            className="hidden"
                        />
                    </label>
                )}
            </div>
        </Field>
    );

    const listSection = (type, title, description, icon, fields) => {
        const items = formData[type];

        return (
            <section className="space-y-4">
                <SectionHeading
                    icon={icon}
                    title={title}
                    description={description}
                />

                <div className="space-y-3">
                    {items.map((item, index) => (
                        <div
                            key={item.id}
                            className="rounded-xl border border-[#EEE6DC] bg-white p-4 transition hover:border-[#E7D6C6]"
                        >
                            <div className="mb-4 flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                    <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#FFF0E5] text-[10px] font-bold text-[#FF7200]">
                                        {String(index + 1).padStart(2, "0")}
                                    </span>

                                    <span className="text-[10px] font-bold text-[#50483F]">
                                        {title.slice(0, -1)} Details
                                    </span>
                                </div>

                                <button
                                    type="button"
                                    onClick={() => removeListItem(type, item.id)}
                                    className="flex h-8 w-8 items-center justify-center rounded-lg text-[#A69A8E] transition hover:bg-red-50 hover:text-red-600"
                                >
                                    <IconTrash size={14} />
                                </button>
                            </div>

                            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                {fields.map((field) => (
                                    <div
                                        key={field.name}
                                        className={field.full ? "sm:col-span-2" : ""}
                                    >
                                        <Field label={field.label}>
                                            {field.type === "textarea" ? (
                                                <TextArea
                                                    rows={field.rows || 3}
                                                    value={item[field.name]}
                                                    placeholder={field.placeholder}
                                                    onChange={(event) =>
                                                        updateListItem(
                                                            type,
                                                            item.id,
                                                            field.name,
                                                            event.target.value
                                                        )
                                                    }
                                                />
                                            ) : field.type === "icon" ? (
                                                <SelectInput
                                                    value={item[field.name]}
                                                    onChange={(event) =>
                                                        updateListItem(
                                                            type,
                                                            item.id,
                                                            field.name,
                                                            event.target.value
                                                        )
                                                    }
                                                >
                                                    {ICON_OPTIONS.map((option) => (
                                                        <option
                                                            key={option.value}
                                                            value={option.value}
                                                        >
                                                            {option.label}
                                                        </option>
                                                    ))}

                                                    <option value="IconCheck">Check</option>
                                                    <option value="IconStar">Star</option>
                                                </SelectInput>
                                            ) : (
                                                <TextInput
                                                    value={item[field.name]}
                                                    placeholder={field.placeholder}
                                                    onChange={(event) =>
                                                        updateListItem(
                                                            type,
                                                            item.id,
                                                            field.name,
                                                            event.target.value
                                                        )
                                                    }
                                                />
                                            )}
                                        </Field>
                                    </div>
                                ))}
                            </div>
                        </div>
                    ))}

                    <button
                        type="button"
                        onClick={() => addListItem(type)}
                        className="flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-dashed border-[#E9C7AB] bg-[#FFFAF5] text-[10px] font-bold text-[#E86A08] transition hover:border-[#FF7200] hover:bg-[#FFF0E5]"
                    >
                        <IconPlus size={15} />
                        Add {title.slice(0, -1)}
                    </button>
                </div>
            </section>
        );
    };

    return (
        <div className="min-h-screen space-y-5 bg-[#FAF9F7] p-4 sm:p-5 lg:p-6">
            <div className="flex flex-col justify-between gap-4 rounded-2xl border border-[#ECE6DE] bg-white p-4 shadow-[0_3px_15px_rgba(35,27,15,0.025)] sm:flex-row sm:items-center sm:p-5">
                <div className="flex items-center gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#FFF0E5] text-[#FF7200]">
                        <IconLayersIntersect size={23} stroke={1.8} />
                    </div>

                    <div>
                        <div className="flex flex-wrap items-center gap-2">
                            <h1 className="text-[18px] font-bold tracking-tight text-[#211E1A]">
                                Services Management
                            </h1>

                            <span className="rounded-md border border-[#FFE0C9] bg-[#FFF6EE] px-2 py-0.5 text-[9px] font-bold text-[#E86A08]">
                                CONTENT MANAGER
                            </span>
                        </div>

                        <p className="mt-1 text-[10px] text-[#8A8378]">
                            Manage your services, landing pages, content and SEO settings.
                        </p>
                    </div>
                </div>

                <div className="flex items-center gap-2">
                    <button
                        type="button"
                        onClick={() => {
                            fetchCategories();
                            fetchServices();
                        }}
                        disabled={loading}
                        className="inline-flex h-10 items-center gap-2 rounded-lg border border-[#E9E3DA] bg-white px-3.5 text-[10px] font-semibold text-[#625B51] transition hover:border-[#FF7200]/50 hover:bg-[#FFF8F3] hover:text-[#FF7200] disabled:opacity-50"
                    >
                        <IconRefresh
                            size={15}
                            className={loading ? "animate-spin" : ""}
                        />
                        Refresh
                    </button>

                    <button
                        type="button"
                        onClick={openAddModal}
                        className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#FF7200] px-4 text-[10px] font-bold text-white shadow-sm shadow-orange-200 transition hover:bg-[#E96500]"
                    >
                        <IconPlus size={15} />
                        Add Service
                    </button>
                </div>
            </div>

            {error && (
                <div className="flex items-center justify-between rounded-xl border border-red-200 bg-red-50 px-4 py-3">
                    <div className="flex items-center gap-2 text-red-600">
                        <IconAlertCircle size={17} />
                        <p className="text-[11px]">{error}</p>
                    </div>

                    <button
                        type="button"
                        onClick={fetchServices}
                        className="text-[10px] font-bold text-red-600"
                    >
                        Retry
                    </button>
                </div>
            )}

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
                {stats.map((stat) => {
                    const StatIcon = stat.icon;

                    return (
                        <div
                            key={stat.title}
                            className="rounded-xl border border-[#EAE5DD] bg-white p-4 shadow-[0_2px_10px_rgba(35,27,15,0.025)] transition hover:-translate-y-0.5 hover:shadow-md"
                        >
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-[10px] font-semibold text-[#8E857A]">
                                        {stat.title}
                                    </p>

                                    <p className="mt-1.5 text-[24px] font-bold tracking-tight text-[#28231D]">
                                        {loading ? "—" : stat.value}
                                    </p>

                                    <p className="mt-1 text-[9px] text-[#A49A8E]">
                                        {stat.detail}
                                    </p>
                                </div>

                                <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${stat.bg} ${stat.color}`}>
                                    <StatIcon size={20} />
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>

            <DataTable
                title="All Services"
                description="Search, filter, export and manage your website services."
                columns={columns}
                data={services}
                loading={loading}
                filterKey="status"
                filterOptions={[
                    { label: "Active", value: "Active" },
                    { label: "Inactive", value: "Inactive" },
                ]}
                searchPlaceholder="Search service name, category, slug..."
                exportFileName="globaltechnext-services"
                exportColumns={exportColumns}
                defaultPageSize={10}
                pageSizeOptions={[5, 10, 25, 50, 100]}
                onBulkDelete={handleBulkDelete}
                onRefresh={fetchServices}
                emptyMessage="No services found."
            />

            {modalOpen && (
                <div
                    className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-[#17130F]/65 p-2 backdrop-blur-[4px] sm:p-4"
                    onMouseDown={(event) => {
                        if (event.target === event.currentTarget) {
                            closeModal();
                        }
                    }}
                >
                    <div className="my-auto flex max-h-[96vh] w-full max-w-[1120px] flex-col overflow-hidden rounded-2xl border border-[#EEE5DB] bg-white shadow-[0_25px_90px_rgba(0,0,0,0.24)]">
                        <div className="flex shrink-0 items-center justify-between border-b border-[#F0EAE3] bg-white px-4 py-4 sm:px-6">
                            <div className="flex items-center gap-3">
                                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#FFF0E5] text-[#FF7200]">
                                    {editingService ? (
                                        <IconPencil size={20} />
                                    ) : (
                                        <IconSparkles size={20} />
                                    )}
                                </div>

                                <div>
                                    <div className="flex flex-wrap items-center gap-2">
                                        <h2 className="text-[15px] font-bold text-[#24211D]">
                                            {editingService
                                                ? "Edit Service"
                                                : "Create New Service"}
                                        </h2>

                                        <span className="rounded-md bg-[#F5F2ED] px-2 py-0.5 text-[8px] font-bold tracking-wide text-[#83796D]">
                                            SERVICE BUILDER
                                        </span>
                                    </div>

                                    <p className="mt-1 text-[10px] text-[#999087]">
                                        Configure service details, media, features, SEO and publishing.
                                    </p>
                                </div>
                            </div>

                            <button
                                type="button"
                                onClick={closeModal}
                                disabled={saving}
                                className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#EEE7DF] text-[#777067] transition hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                            >
                                <IconX size={17} />
                            </button>
                        </div>

                        <form
                            onSubmit={handleSubmit}
                            className="flex min-h-0 flex-1 flex-col"
                        >
                            <div className="flex-1 space-y-8 overflow-y-auto bg-[#FCFBF9] px-4 py-6 sm:px-6 lg:px-8">
                                <section className="space-y-4">
                                    <SectionHeading
                                        icon={IconFileText}
                                        title="Basic Service Information"
                                        description="Add the service name, category, URL and detailed content."
                                        number="01"
                                    />

                                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                        <Field label="Service Name" required>
                                            <TextInput
                                                name="name"
                                                value={formData.name}
                                                onChange={handleInputChange}
                                                placeholder="e.g. Web Design & Development"
                                                maxLength={120}
                                            />
                                        </Field>

                                        <Field
                                            label="Service Category"
                                            hint="Optional. You can create a service without a category."
                                        >
                                            <SelectInput
                                                name="categoryId"
                                                value={formData.categoryId || ""}
                                                onChange={handleInputChange}
                                            >
                                                <option value="">
                                                    {categoryLoading
                                                        ? "Loading categories..."
                                                        : "No Category — Direct Service"}
                                                </option>

                                                {activeCategories.map((category) => (
                                                    <option
                                                        key={getId(category)}
                                                        value={getId(category)}
                                                    >
                                                        {category.name}
                                                    </option>
                                                ))}
                                            </SelectInput>
                                        </Field>

                                        <Field
                                            label="Service Slug"
                                            hint="Automatically generated from the service name."
                                        >
                                            <TextInput
                                                name="slug"
                                                value={formData.slug}
                                                onChange={handleInputChange}
                                                placeholder="web-design-development"
                                                maxLength={150}
                                            />
                                        </Field>

                                        <Field label="Tagline">
                                            <TextInput
                                                name="tagline"
                                                value={formData.tagline}
                                                onChange={handleInputChange}
                                                placeholder="Creative solutions that grow your business."
                                                maxLength={200}
                                            />
                                        </Field>

                                        <div className="sm:col-span-2">
                                            <Field
                                                label="Short Description"
                                                hint={`${formData.shortDescription.length}/300 characters`}
                                            >
                                                <TextArea
                                                    value={formData.shortDescription}
                                                    onChange={(event) =>
                                                        setFormData((previous) => ({
                                                            ...previous,
                                                            shortDescription: event.target.value,
                                                        }))
                                                    }
                                                    placeholder="Write an attractive short introduction about this service..."
                                                    rows={3}
                                                    maxLength={300}
                                                />
                                            </Field>
                                        </div>

                                        <div className="sm:col-span-2">
                                            <Field label="Full Service Description">
                                                <TextArea
                                                    value={formData.description}
                                                    onChange={(event) =>
                                                        setFormData((previous) => ({
                                                            ...previous,
                                                            description: event.target.value,
                                                        }))
                                                    }
                                                    placeholder="Explain your service in detail. Include what you offer, how it works, who it is for and what makes it valuable..."
                                                    rows={7}
                                                    maxLength={10000}
                                                />
                                            </Field>
                                        </div>

                                        <Field label="Service Page URL">
                                            <TextInput
                                                name="link"
                                                value={formData.link}
                                                onChange={handleInputChange}
                                                placeholder="/services/web-design"
                                            />
                                        </Field>

                                        <Field label="Service Icon">
                                            <SelectInput
                                                name="icon"
                                                value={formData.icon}
                                                onChange={handleInputChange}
                                            >
                                                {ICON_OPTIONS.map((item) => (
                                                    <option
                                                        key={item.value}
                                                        value={item.value}
                                                    >
                                                        {item.label}
                                                    </option>
                                                ))}
                                            </SelectInput>
                                        </Field>
                                    </div>
                                </section>

                                <section className="space-y-4">
                                    <SectionHeading
                                        icon={IconPhoto}
                                        title="Media & Visual Content"
                                        description="Upload the service thumbnail, hero banner and social sharing image."
                                        number="02"
                                    />

                                    <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
                                        {uploadBox(
                                            "image",
                                            "Featured Image",
                                            "Used on service cards and listings.",
                                            imageInputRef
                                        )}

                                        {uploadBox(
                                            "bannerImage",
                                            "Hero Banner Image",
                                            "Used in the service landing page hero section.",
                                            bannerInputRef,
                                            true
                                        )}

                                        {uploadBox(
                                            "ogImage",
                                            "Social / OG Image",
                                            "Used when sharing the page on social platforms.",
                                            ogInputRef
                                        )}
                                    </div>

                                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                        <Field label="Featured Image Alt Text">
                                            <TextInput
                                                name="imageAlt"
                                                value={formData.imageAlt}
                                                onChange={handleInputChange}
                                                placeholder="Web design service illustration"
                                            />
                                        </Field>

                                        <Field label="Banner Image Alt Text">
                                            <TextInput
                                                name="bannerAlt"
                                                value={formData.bannerAlt}
                                                onChange={handleInputChange}
                                                placeholder="Professional website development team"
                                            />
                                        </Field>
                                    </div>
                                </section>

                                {listSection(
                                    "features",
                                    "Key Features",
                                    "Highlight the main features and capabilities of this service.",
                                    IconStar,
                                    [
                                        {
                                            name: "title",
                                            label: "Feature Title",
                                            placeholder: "Responsive Design",
                                        },
                                        {
                                            name: "icon",
                                            label: "Feature Icon",
                                            type: "icon",
                                        },
                                        {
                                            name: "description",
                                            label: "Feature Description",
                                            placeholder: "Explain what this feature offers...",
                                            type: "textarea",
                                            full: true,
                                        },
                                    ]
                                )}

                                {listSection(
                                    "benefits",
                                    "Benefits & Advantages",
                                    "Explain why customers should choose this service.",
                                    IconAward,
                                    [
                                        {
                                            name: "title",
                                            label: "Benefit Title",
                                            placeholder: "Improved Business Growth",
                                        },
                                        {
                                            name: "icon",
                                            label: "Benefit Icon",
                                            type: "icon",
                                        },
                                        {
                                            name: "description",
                                            label: "Benefit Description",
                                            placeholder: "Describe the business benefit...",
                                            type: "textarea",
                                            full: true,
                                        },
                                    ]
                                )}

                                {listSection(
                                    "process",
                                    "Our Working Process",
                                    "Add the steps involved in delivering this service.",
                                    IconRoute,
                                    [
                                        {
                                            name: "title",
                                            label: "Step Title",
                                            placeholder: "Discovery & Planning",
                                        },
                                        {
                                            name: "duration",
                                            label: "Estimated Duration",
                                            placeholder: "2-3 Days",
                                        },
                                        {
                                            name: "description",
                                            label: "Step Description",
                                            placeholder: "Explain what happens during this step...",
                                            type: "textarea",
                                            full: true,
                                        },
                                    ]
                                )}

                                <section className="space-y-4">
                                    <SectionHeading
                                        icon={IconCode}
                                        title="Technologies & Tools"
                                        description="Add technologies, platforms and tools used to deliver this service."
                                        number="06"
                                    />

                                    <div className="flex gap-2">
                                        <input
                                            value={technologyInput}
                                            onChange={(event) =>
                                                setTechnologyInput(event.target.value)
                                            }
                                            onKeyDown={(event) => {
                                                if (event.key === "Enter") {
                                                    event.preventDefault();
                                                    addTechnology();
                                                }
                                            }}
                                            placeholder="e.g. React, Next.js, Laravel, Node.js..."
                                            className="h-10 min-w-0 flex-1 rounded-lg border border-[#E8E1D8] bg-white px-3 text-[11px] outline-none transition placeholder:text-[#AAA196] focus:border-[#FF7200] focus:ring-2 focus:ring-[#FF7200]/10"
                                        />

                                        <button
                                            type="button"
                                            onClick={addTechnology}
                                            className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-lg bg-[#FF7200] px-4 text-[10px] font-bold text-white transition hover:bg-[#E96500]"
                                        >
                                            <IconPlus size={14} />
                                            Add
                                        </button>
                                    </div>

                                    <div className="flex min-h-16 flex-wrap content-start gap-2 rounded-xl border border-[#EEE6DC] bg-white p-3">
                                        {formData.technologies.length ? (
                                            formData.technologies.map((tech, index) => (
                                                <span
                                                    key={`${tech}-${index}`}
                                                    className="inline-flex items-center gap-2 rounded-lg border border-[#FFE1C8] bg-[#FFF6EE] px-3 py-2 text-[10px] font-semibold text-[#8C4B18]"
                                                >
                                                    {tech}

                                                    <button
                                                        type="button"
                                                        onClick={() => removeTechnology(tech)}
                                                        className="text-red-400 hover:text-red-600"
                                                    >
                                                        <IconX size={12} />
                                                    </button>
                                                </span>
                                            ))
                                        ) : (
                                            <p className="text-[10px] text-[#AAA196]">
                                                No technologies added yet.
                                            </p>
                                        )}
                                    </div>
                                </section>

                                {listSection(
                                    "faqs",
                                    "Frequently Asked Questions",
                                    "Add common customer questions and their answers.",
                                    IconQuestionMark,
                                    [
                                        {
                                            name: "question",
                                            label: "Question",
                                            placeholder: "How long does this service take?",
                                            full: true,
                                        },
                                        {
                                            name: "answer",
                                            label: "Answer",
                                            placeholder: "Write a clear and helpful answer...",
                                            type: "textarea",
                                            rows: 4,
                                            full: true,
                                        },
                                    ]
                                )}

                                <section className="space-y-4">
                                    <SectionHeading
                                        icon={IconBrandGoogle}
                                        title="SEO & Search Engine Optimization"
                                        description="Configure search metadata and keywords for better search visibility."
                                        number="08"
                                    />

                                    <div className="overflow-hidden rounded-xl border border-[#DDEBDD] bg-white">
                                        <div className="flex items-center justify-between border-b border-[#E6EFE5] bg-[#F7FCF7] px-4 py-3">
                                            <div className="flex items-center gap-2">
                                                <IconWorld size={17} className="text-green-600" />
                                                <p className="text-[10px] font-bold text-[#386A40]">
                                                    Google Search Preview
                                                </p>
                                            </div>

                                            <span className="rounded-md bg-white px-2 py-1 text-[8px] font-semibold text-[#789079]">
                                                LIVE PREVIEW
                                            </span>
                                        </div>

                                        <div className="p-4">
                                            <p className="text-[14px] font-semibold text-[#1A5DB4]">
                                                {formData.metaTitle || formData.name || "Service Page Title"}
                                            </p>

                                            <p className="mt-1 break-all text-[10px] text-[#358052]">
                                                {formData.canonicalUrl || `https://globaltechnext.com/services/${formData.slug || "service-name"}`}
                                            </p>

                                            <p className="mt-1 text-[10px] leading-5 text-[#5F625F]">
                                                {formData.metaDescription || formData.shortDescription || "Your service meta description will appear here in search results."}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                        <div className="sm:col-span-2">
                                            <Field
                                                label="Meta Title"
                                                hint={`${formData.metaTitle.length}/70 characters. Recommended: 50–60 characters.`}
                                            >
                                                <TextInput
                                                    name="metaTitle"
                                                    value={formData.metaTitle}
                                                    onChange={handleInputChange}
                                                    placeholder="Professional Web Design Services | GlobalTechNext"
                                                    maxLength={70}
                                                />
                                            </Field>
                                        </div>

                                        <div className="sm:col-span-2">
                                            <Field
                                                label="Meta Description"
                                                hint={`${formData.metaDescription.length}/170 characters. Recommended: 140–160 characters.`}
                                            >
                                                <TextArea
                                                    value={formData.metaDescription}
                                                    onChange={(event) =>
                                                        setFormData((previous) => ({
                                                            ...previous,
                                                            metaDescription: event.target.value,
                                                        }))
                                                    }
                                                    placeholder="Write a compelling search engine description..."
                                                    rows={3}
                                                    maxLength={170}
                                                />
                                            </Field>
                                        </div>

                                        <Field label="Focus Keyword">
                                            <TextInput
                                                name="focusKeyword"
                                                value={formData.focusKeyword}
                                                onChange={handleInputChange}
                                                placeholder="web design services"
                                            />
                                        </Field>

                                        <Field
                                            label="Secondary Keywords"
                                            hint="Separate multiple keywords with commas."
                                        >
                                            <TextInput
                                                name="keywords"
                                                value={formData.keywords}
                                                onChange={handleInputChange}
                                                placeholder="website design, responsive design, UI UX"
                                            />
                                        </Field>

                                        <div className="sm:col-span-2">
                                            <Field label="Canonical URL">
                                                <TextInput
                                                    name="canonicalUrl"
                                                    value={formData.canonicalUrl}
                                                    onChange={handleInputChange}
                                                    placeholder="https://globaltechnext.com/services/web-design"
                                                />
                                            </Field>
                                        </div>
                                    </div>

                                    <div className="rounded-xl border border-[#EEE6DC] bg-white p-4">
                                        <div className="mb-4 flex items-center gap-2">
                                            <IconWorldWww size={17} className="text-[#FF7200]" />
                                            <p className="text-[10px] font-bold text-[#4A443D]">
                                                Open Graph / Social Media SEO
                                            </p>
                                        </div>

                                        <div className="space-y-3">
                                            <Field label="OG Title">
                                                <TextInput
                                                    name="ogTitle"
                                                    value={formData.ogTitle}
                                                    onChange={handleInputChange}
                                                    placeholder="Title displayed when sharing this service"
                                                />
                                            </Field>

                                            <Field label="OG Description">
                                                <TextArea
                                                    value={formData.ogDescription}
                                                    onChange={(event) =>
                                                        setFormData((previous) => ({
                                                            ...previous,
                                                            ogDescription: event.target.value,
                                                        }))
                                                    }
                                                    placeholder="Social sharing description..."
                                                    rows={3}
                                                />
                                            </Field>
                                        </div>
                                    </div>
                                </section>

                                <section className="space-y-4">
                                    <SectionHeading
                                        icon={IconRocket}
                                        title="Call To Action Section"
                                        description="Encourage visitors to contact your business or purchase your service."
                                        number="09"
                                    />

                                    <div className="rounded-xl border border-[#F2DCC9] bg-[#FFFAF5] p-4 sm:p-5">
                                        <div className="mb-4 flex items-center gap-2">
                                            <IconSparkles size={17} className="text-[#FF7200]" />
                                            <p className="text-[10px] font-bold text-[#5D4531]">
                                                CTA Content
                                            </p>
                                        </div>

                                        <div className="space-y-3">
                                            <Field label="CTA Heading">
                                                <TextInput
                                                    name="ctaTitle"
                                                    value={formData.ctaTitle}
                                                    onChange={handleInputChange}
                                                    placeholder="Ready to start your next project?"
                                                />
                                            </Field>

                                            <Field label="CTA Description">
                                                <TextArea
                                                    value={formData.ctaDescription}
                                                    onChange={(event) =>
                                                        setFormData((previous) => ({
                                                            ...previous,
                                                            ctaDescription: event.target.value,
                                                        }))
                                                    }
                                                    placeholder="Tell visitors why they should contact you..."
                                                    rows={3}
                                                />
                                            </Field>

                                            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                                <Field label="Button Text">
                                                    <TextInput
                                                        name="ctaButtonText"
                                                        value={formData.ctaButtonText}
                                                        onChange={handleInputChange}
                                                        placeholder="Get Started"
                                                    />
                                                </Field>

                                                <Field label="Button URL">
                                                    <TextInput
                                                        name="ctaButtonUrl"
                                                        value={formData.ctaButtonUrl}
                                                        onChange={handleInputChange}
                                                        placeholder="/contact"
                                                    />
                                                </Field>
                                            </div>
                                        </div>
                                    </div>
                                </section>

                                <section className="space-y-4">
                                    <SectionHeading
                                        icon={IconSettings}
                                        title="Publishing & Display Settings"
                                        description="Configure visibility, featured placement and display order."
                                        number="10"
                                    />

                                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                        <Field label="Publishing Status">
                                            <SelectInput
                                                name="status"
                                                value={formData.status}
                                                onChange={handleInputChange}
                                            >
                                                <option value="1">Active / Published</option>
                                                <option value="0">Inactive / Draft</option>
                                            </SelectInput>
                                        </Field>

                                        <Field label="Sort Order">
                                            <TextInput
                                                type="number"
                                                min="0"
                                                name="sortOrder"
                                                value={formData.sortOrder}
                                                onChange={handleInputChange}
                                            />
                                        </Field>

                                        <Field label="Publishing Date">
                                            <TextInput
                                                type="datetime-local"
                                                name="publishedAt"
                                                value={
                                                    formData.publishedAt
                                                        ? String(formData.publishedAt).slice(0, 16)
                                                        : ""
                                                }
                                                onChange={handleInputChange}
                                            />
                                        </Field>

                                        <div className="flex items-end">
                                            <label className="flex min-h-10 w-full cursor-pointer items-center justify-between rounded-lg border border-[#EEE6DC] bg-white px-3 py-2.5 transition hover:border-[#F3C7A7]">
                                                <div className="flex items-center gap-2.5">
                                                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-50 text-amber-600">
                                                        <IconStar size={16} />
                                                    </div>

                                                    <div>
                                                        <p className="text-[10px] font-bold text-[#443C33]">
                                                            Featured Service
                                                        </p>

                                                        <p className="text-[9px] text-[#999087]">
                                                            Highlight this service
                                                        </p>
                                                    </div>
                                                </div>

                                                <input
                                                    type="checkbox"
                                                    checked={formData.featured}
                                                    onChange={toggleFeatured}
                                                    className="h-4 w-4 accent-[#FF7200]"
                                                />
                                            </label>
                                        </div>
                                    </div>
                                </section>

                                <div className="rounded-xl border border-[#F2E4D8] bg-[#FFFAF5] p-4">
                                    <div className="flex items-start gap-3">
                                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white text-[#FF7200] shadow-sm">
                                            <IconBulb size={18} />
                                        </div>

                                        <div>
                                            <p className="text-[10px] font-bold text-[#624A35]">
                                                Before publishing
                                            </p>

                                            <p className="mt-1 text-[9px] leading-5 text-[#87796B]">
                                                Check your service title, category, descriptions, images, key features and SEO metadata. Make sure all CTA links work correctly before publishing.
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="flex shrink-0 flex-col-reverse gap-2 border-t border-[#F0EAE3] bg-white px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-6">
                                <p className="hidden text-[9px] text-[#A39A8F] sm:block">
                                    <IconShieldCheck
                                        size={13}
                                        className="mr-1 inline text-green-600"
                                    />
                                    Your service content is saved to your database.
                                </p>

                                <div className="flex flex-col-reverse gap-2 sm:flex-row">
                                    <button
                                        type="button"
                                        onClick={closeModal}
                                        disabled={saving}
                                        className="inline-flex h-10 items-center justify-center rounded-lg border border-[#EAE3DA] bg-white px-5 text-[10px] font-bold text-[#625B51] transition hover:bg-[#F9F6F2]"
                                    >
                                        Cancel
                                    </button>

                                    <button
                                        type="submit"
                                        disabled={saving}
                                        className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-[#FF7200] px-6 text-[10px] font-bold text-white shadow-sm shadow-orange-200 transition hover:bg-[#E96500] disabled:cursor-not-allowed disabled:opacity-60"
                                    >
                                        {saving ? (
                                            <IconLoader2
                                                size={15}
                                                className="animate-spin"
                                            />
                                        ) : (
                                            <IconDeviceFloppy size={15} />
                                        )}

                                        {saving
                                            ? "Saving Service..."
                                            : editingService
                                                ? "Update Service"
                                                : "Publish Service"}
                                    </button>
                                </div>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
