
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
    IconAlignLeft,
    IconLink,
    IconCheck,
    IconEye,
    IconPhoto,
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

const initialForm = {
    name: "",
    slug: "",
    description: "",
    icon: "IconCategory",
    image: null,
    status: "1",
    sortOrder: "0",
    removeImage: false,
};

const swalTheme = {
    confirmButtonColor: "#FF7200",
    cancelButtonColor: "#EAE3DA",
    buttonsStyling: true,
};

const ICON_OPTIONS = [
    { value: "IconCategory", label: "Category", component: IconCategory },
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
];

const makeSlug = (value = "") =>
    String(value)
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "");

const getId = (item) => item?.id || item?._id;

const getImageUrl = (image) => {
    if (!image || typeof image !== "string") return "";

    if (
        image.startsWith("http://") ||
        image.startsWith("https://") ||
        image.startsWith("blob:")
    ) {
        return image;
    }

    return `${API_URL}${image.startsWith("/") ? "" : "/"}${image}`;
};

const getCategoryIcon = (iconName) =>
    ICON_OPTIONS.find((item) => item.value === iconName)?.component ||
    IconCategory;

const normalizeCategory = (item) => ({
    ...item,
    id: getId(item),
    name: item.name || "",
    slug: item.slug || "",
    description: item.description || "",
    image: item.image || "",
    icon: item.icon || "IconCategory",
    status:
        item.status === true ||
        item.status === 1 ||
        item.status === "1" ||
        item.status === "true" ||
        item.status === "Active"
            ? "Active"
            : "Inactive",
    sortOrder: item.sortOrder ?? 0,
});

export default function CategoriesPage() {
    const router = useRouter();
    const fileInputRef = useRef(null);
    const imageObjectUrlRef = useRef("");

    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [deleting, setDeleting] = useState(false);
    const [error, setError] = useState("");

    const [modalOpen, setModalOpen] = useState(false);
    const [editingCategory, setEditingCategory] = useState(null);
    const [formData, setFormData] = useState(initialForm);
    const [imagePreview, setImagePreview] = useState("");
    const [slugManuallyEdited, setSlugManuallyEdited] = useState(false);

    const clearImageObjectUrl = () => {
        if (imageObjectUrlRef.current) {
            URL.revokeObjectURL(imageObjectUrlRef.current);
            imageObjectUrlRef.current = "";
        }
    };

    useEffect(() => {
        const toastCookie = document.cookie
            .split("; ")
            .find((cookie) => cookie.startsWith("auth_toast="));

        if (toastCookie) {
            toast.error(
                decodeURIComponent(
                    toastCookie.substring("auth_toast=".length)
                )
            );

            document.cookie =
                "auth_toast=; path=/; max-age=0; SameSite=Lax";
        }

        return () => {
            clearImageObjectUrl();
        };
    }, []);

    const fetchCategories = useCallback(async () => {
        setLoading(true);
        setError("");

        try {
            const token = getToken();

            if (!token) {
                router.replace("/admin/auth");
                return;
            }

            const response = await fetch(`${API_URL}/api/categories`, {
                method: "GET",
                headers: {
                    Authorization: `Bearer ${token}`,
                    Accept: "application/json",
                },
                cache: "no-store",
            });

            const result = await response.json();

            if (response.status === 401) {
                document.cookie =
                    "admin_token=; path=/; max-age=0; SameSite=Lax";

                router.replace("/admin/auth");
                return;
            }

            if (!response.ok || !result.success) {
                throw new Error(
                    result.message || "Unable to fetch categories."
                );
            }

            const list =
                result.categories ||
                result.data?.categories ||
                result.data ||
                [];

            setCategories(
                Array.isArray(list) ? list.map(normalizeCategory) : []
            );
        } catch (err) {
            console.error("Fetch Categories Error:", err);
            setError(err.message || "Something went wrong.");
        } finally {
            setLoading(false);
        }
    }, [router]);

    useEffect(() => {
        fetchCategories();
    }, [fetchCategories]);

    const resetForm = () => {
        clearImageObjectUrl();

        setFormData({ ...initialForm });
        setImagePreview("");
        setSlugManuallyEdited(false);

        if (fileInputRef.current) {
            fileInputRef.current.value = "";
        }
    };

    const openAddModal = () => {
        setEditingCategory(null);
        resetForm();
        setModalOpen(true);
    };

    const handleEdit = (category) => {
        clearImageObjectUrl();

        setEditingCategory(category);

        setFormData({
            name: category.name || "",
            slug: category.slug || "",
            description: category.description || "",
            icon: category.icon || "IconCategory",
            image: null,
            status: category.status === "Active" ? "1" : "0",
            sortOrder: String(category.sortOrder ?? 0),
            removeImage: false,
        });

        setImagePreview(getImageUrl(category.image));
        setSlugManuallyEdited(true);
        setModalOpen(true);

        if (fileInputRef.current) {
            fileInputRef.current.value = "";
        }
    };

    const closeModal = () => {
        if (saving) return;

        setModalOpen(false);
        setEditingCategory(null);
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

    const handleImageChange = (event) => {
        const file = event.target.files?.[0];

        if (!file) return;

        const allowedTypes = [
            "image/jpeg",
            "image/png",
            "image/webp",
        ];

        if (!allowedTypes.includes(file.type)) {
            toast.error("Only JPG, PNG and WEBP images are allowed.");
            event.target.value = "";
            return;
        }

        if (file.size > 2 * 1024 * 1024) {
            toast.error("Image size must be less than 2MB.");
            event.target.value = "";
            return;
        }

        clearImageObjectUrl();

        const previewUrl = URL.createObjectURL(file);
        imageObjectUrlRef.current = previewUrl;

        setFormData((previous) => ({
            ...previous,
            image: file,
            removeImage: false,
        }));

        setImagePreview(previewUrl);
    };

    const removeImage = () => {
        clearImageObjectUrl();

        setFormData((previous) => ({
            ...previous,
            image: null,
            removeImage: true,
        }));

        setImagePreview("");

        if (fileInputRef.current) {
            fileInputRef.current.value = "";
        }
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
        const icon = formData.icon || "IconCategory";

        if (!name) {
            toast.error("Please enter category name.");
            return;
        }

        if (!slug) {
            toast.error("Please enter a valid category slug.");
            return;
        }

        const payload = new FormData();

        payload.append("name", name);
        payload.append("slug", slug);
        payload.append("description", formData.description || "");
        payload.append("icon", icon);
        payload.append(
            "status",
            formData.status === "1" ? "true" : "false"
        );
        payload.append("sortOrder", String(formData.sortOrder || 0));

        if (formData.image instanceof File) {
            payload.append("image", formData.image);
        }

        if (formData.removeImage) {
            payload.append("removeImage", "true");
        }

        console.log("========== CATEGORY FORM DATA ==========");

        for (const [key, value] of payload.entries()) {
            console.log(
                key,
                value instanceof File
                    ? {
                        name: value.name,
                        type: value.type,
                        size: value.size,
                    }
                    : value
            );
        }

        console.log("========================================");

        setSaving(true);

        try {
            const isEditing = Boolean(editingCategory);

            const response = await fetch(
                isEditing
                    ? `${API_URL}/api/categories/${editingCategory.id}`
                    : `${API_URL}/api/categories`,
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

            console.log("Category API Response:", result);

            if (response.status === 401) {
                router.replace("/admin/auth");
                throw new Error("Session expired. Please login again.");
            }

            if (!response.ok || !result.success) {
                throw new Error(
                    result.message || "Unable to save category."
                );
            }

            toast.success(
                isEditing
                    ? "Category updated successfully."
                    : "Category created successfully."
            );

            setModalOpen(false);
            setEditingCategory(null);
            resetForm();

            await fetchCategories();
        } catch (err) {
            console.error("Save Category Error:", err);
            toast.error(err.message || "Something went wrong.");
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async (category) => {
        if (deleting) return;

        const confirmation = await Swal.fire({
            ...swalTheme,
            title: "Delete Category?",
            html: `Are you sure you want to delete <strong>${category.name}</strong>?<br/><small>This action cannot be undone.</small>`,
            icon: "warning",
            showCancelButton: true,
            confirmButtonText: "Yes, Delete",
            cancelButtonText: "Cancel",
            reverseButtons: true,
            focusCancel: true,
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
                `${API_URL}/api/categories/${category.id}`,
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
                    result.message || "Unable to delete category."
                );
            }

            setCategories((previous) =>
                previous.filter((item) => item.id !== category.id)
            );

            await Swal.fire({
                ...swalTheme,
                title: "Deleted!",
                text: "Category deleted successfully.",
                icon: "success",
                timer: 1600,
                showConfirmButton: false,
            });
        } catch (err) {
            console.error("Delete Category Error:", err);
            toast.error(err.message || "Unable to delete category.");
        } finally {
            setDeleting(false);
        }
    };

    const handleBulkDelete = async (selectedCategories) => {
        if (!selectedCategories.length || deleting) return;

        const confirmation = await Swal.fire({
            ...swalTheme,
            title: "Delete Selected Categories?",
            html: `You are about to delete <strong>${selectedCategories.length}</strong> categories.<br/><small>This action cannot be undone.</small>`,
            icon: "warning",
            showCancelButton: true,
            confirmButtonText: "Yes, Delete All",
            cancelButtonText: "Cancel",
            reverseButtons: true,
            focusCancel: true,
        });

        if (!confirmation.isConfirmed) return;

        setDeleting(true);

        try {
            const token = getToken();

            if (!token) {
                router.replace("/admin/auth");
                return;
            }

            const results = await Promise.all(
                selectedCategories.map(async (category) => {
                    const response = await fetch(
                        `${API_URL}/api/categories/${category.id}`,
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
                            `${category.name}: ${result.message || "Delete failed"}`
                        );
                    }

                    return category.id;
                })
            );

            const deletedIds = new Set(results);

            setCategories((previous) =>
                previous.filter((item) => !deletedIds.has(item.id))
            );

            await Swal.fire({
                ...swalTheme,
                title: "Categories Deleted!",
                text: `${results.length} categories deleted successfully.`,
                icon: "success",
                timer: 1600,
                showConfirmButton: false,
            });
        } catch (err) {
            console.error("Bulk Delete Error:", err);
            toast.error(err.message || "Unable to delete categories.");
            await fetchCategories();
        } finally {
            setDeleting(false);
        }
    };

    const columns = useMemo(
        () => [
            {
                accessorKey: "name",
                header: "Category",
                cell: ({ row }) => {
                    const category = row.original;
                    const CategoryIcon = getCategoryIcon(category.icon);

                    return (
                        <div className="flex min-w-[200px] items-center gap-2.5">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-[#FFE0CA] bg-[#FFF0E5] text-[#FF7200]">
                                {category.image ? (
                                    <img
                                        src={getImageUrl(category.image)}
                                        alt={category.name}
                                        className="h-full w-full object-cover"
                                    />
                                ) : (
                                    <CategoryIcon size={19} stroke={1.8} />
                                )}
                            </div>

                            <div className="min-w-0">
                                <p className="truncate text-[11px] font-semibold text-[#29251F]">
                                    {category.name || "Untitled Category"}
                                </p>

                                <p className="mt-0.5 text-[9px] text-[#999087]">
                                    ID: {String(category.id || "").slice(-8).toUpperCase()}
                                </p>
                            </div>
                        </div>
                    );
                },
            },
            {
                accessorKey: "slug",
                header: "Slug",
                cell: ({ getValue }) => (
                    <div className="flex min-w-[130px] items-center gap-1.5 text-[10px] text-[#756D62]">
                        <IconLink size={13} className="shrink-0 text-[#A79D90]" />
                        <span>{getValue() || "—"}</span>
                    </div>
                ),
            },
            {
                accessorKey: "description",
                header: "Description",
                cell: ({ getValue }) => (
                    <p className="max-w-[280px] truncate text-[10px] text-[#756D62]">
                        {getValue() || "—"}
                    </p>
                ),
            },
            {
                accessorKey: "icon",
                header: "Icon",
                enableSorting: false,
                cell: ({ getValue }) => {
                    const CategoryIcon = getCategoryIcon(getValue());

                    return (
                        <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#F0DFD1] bg-[#FFF9F4] text-[#FF7200]">
                            <CategoryIcon size={17} />
                        </div>
                    );
                },
            },
            {
                accessorKey: "status",
                header: "Status",
                cell: ({ getValue }) => {
                    const isActive = getValue() === "Active";

                    return (
                        <span
                            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[9px] font-semibold ${
                                isActive
                                    ? "border-green-200 bg-green-50 text-green-700"
                                    : "border-red-200 bg-red-50 text-red-600"
                            }`}
                        >
                            <span className="h-1.5 w-1.5 rounded-full bg-current" />
                            {isActive ? "Active" : "Inactive"}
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
                        <button
                            type="button"
                            onClick={() => handleEdit(row.original)}
                            title="Edit category"
                            className="flex h-7 w-7 items-center justify-center rounded-md border border-[#F0DFD1] bg-[#FFF9F4] text-[#81796F] transition hover:border-[#FF7200]/40 hover:bg-[#FFF0E4] hover:text-[#FF7200]"
                        >
                            <IconPencil size={14} />
                        </button>

                        <button
                            type="button"
                            onClick={() => handleDelete(row.original)}
                            title="Delete category"
                            disabled={deleting}
                            className="flex h-7 w-7 items-center justify-center rounded-md border border-[#F0DFD1] bg-[#FFF9F4] text-[#81796F] transition hover:border-red-200 hover:bg-red-50 hover:text-red-600 disabled:opacity-40"
                        >
                            <IconTrash size={14} />
                        </button>
                    </div>
                ),
            },
        ],
        [deleting]
    );

    const exportColumns = useMemo(
        () => [
            { header: "ID", accessor: "id" },
            { header: "Category Name", accessor: "name" },
            { header: "Slug", accessor: "slug" },
            { header: "Description", accessor: "description" },
            { header: "Icon", accessor: "icon" },
            { header: "Image", accessor: "image" },
            { header: "Status", accessor: "status" },
        ],
        []
    );

    const activeCategories = categories.filter(
        (category) => category.status === "Active"
    ).length;

    const inactiveCategories = categories.length - activeCategories;

    return (
        <div className="space-y-5 p-4 sm:p-5 lg:p-6">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#FFE3CF] bg-[#FFF0E5] text-[#FF7200]">
                        <IconCategory size={20} stroke={1.8} />
                    </div>

                    <div>
                        <h1 className="text-[18px] font-bold tracking-tight text-[#191815]">
                            Service Categories
                        </h1>
                        <p className="mt-0.5 text-[10px] text-[#8A8378]">
                            Create and manage your website service categories.
                        </p>
                    </div>
                </div>

                <div className="flex items-center gap-2">
                    <button
                        type="button"
                        onClick={fetchCategories}
                        disabled={loading}
                        className="inline-flex h-9 items-center justify-center gap-2 rounded-lg border border-[#E9E3DA] bg-white px-3 text-[10px] font-semibold text-[#625B51] transition hover:border-[#FF7200]/50 hover:bg-[#FFF8F3] hover:text-[#FF7200] disabled:opacity-50"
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
                        className="inline-flex h-9 items-center justify-center gap-2 rounded-lg bg-[#FF7200] px-3.5 text-[10px] font-semibold text-white shadow-sm shadow-orange-200 transition hover:bg-[#E96500] active:scale-[0.98]"
                    >
                        <IconPlus size={15} />
                        Add Category
                    </button>
                </div>
            </div>

            {error && (
                <div className="flex items-center justify-between gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3">
                    <div className="flex items-center gap-2 text-red-600">
                        <IconAlertCircle size={17} />
                        <p className="text-[11px] font-medium">{error}</p>
                    </div>

                    <button
                        type="button"
                        onClick={fetchCategories}
                        className="text-[10px] font-bold text-red-600 hover:underline"
                    >
                        Retry
                    </button>
                </div>
            )}

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div className="rounded-xl border border-[#EAE5DD] bg-white p-3.5 shadow-[0_2px_10px_rgba(35,27,15,0.025)]">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-[10px] font-medium text-[#8E857A]">
                                Total Categories
                            </p>
                            <p className="mt-1 text-[21px] font-bold tracking-tight text-[#28231D]">
                                {loading ? "—" : categories.length}
                            </p>
                        </div>
                        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#FFF0E5] text-[#FF7200]">
                            <IconCategory size={18} />
                        </div>
                    </div>
                    <p className="mt-2 text-[9px] text-[#A39A8F]">
                        All service categories
                    </p>
                </div>

                <div className="rounded-xl border border-[#EAE5DD] bg-white p-3.5 shadow-[0_2px_10px_rgba(35,27,15,0.025)]">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-[10px] font-medium text-[#8E857A]">
                                Active Categories
                            </p>
                            <p className="mt-1 text-[21px] font-bold tracking-tight text-green-700">
                                {loading ? "—" : activeCategories}
                            </p>
                        </div>
                        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-green-50 text-green-600">
                            <IconCheck size={18} />
                        </div>
                    </div>
                    <p className="mt-2 text-[9px] text-[#A39A8F]">
                        Visible categories
                    </p>
                </div>

                <div className="rounded-xl border border-[#EAE5DD] bg-white p-3.5 shadow-[0_2px_10px_rgba(35,27,15,0.025)]">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-[10px] font-medium text-[#8E857A]">
                                Inactive Categories
                            </p>
                            <p className="mt-1 text-[21px] font-bold tracking-tight text-red-600">
                                {loading ? "—" : inactiveCategories}
                            </p>
                        </div>
                        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-red-50 text-red-500">
                            <IconEye size={18} />
                        </div>
                    </div>
                    <p className="mt-2 text-[9px] text-[#A39A8F]">
                        Hidden categories
                    </p>
                </div>
            </div>

            <DataTable
                title="All Categories"
                description="View, search, filter, export and manage service categories."
                columns={columns}
                data={categories}
                loading={loading}
                filterKey="status"
                filterOptions={[
                    { label: "Active", value: "Active" },
                    { label: "Inactive", value: "Inactive" },
                ]}
                searchPlaceholder="Search category name, slug, description..."
                exportFileName="globaltechnext-categories"
                exportColumns={exportColumns}
                defaultPageSize={10}
                pageSizeOptions={[5, 10, 25, 50, 100]}
                onBulkDelete={handleBulkDelete}
                onRefresh={fetchCategories}
                emptyMessage="No service categories found."
            />

            {modalOpen && (
                <div
                    className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-[#17130F]/50 p-3 backdrop-blur-[3px] sm:p-5"
                    onMouseDown={(event) => {
                        if (event.target === event.currentTarget) {
                            closeModal();
                        }
                    }}
                >
                    <div className="my-auto w-full max-w-[580px] overflow-hidden rounded-2xl border border-[#EEE5DB] bg-white shadow-[0_20px_70px_rgba(0,0,0,0.18)]">
                        <div className="flex items-center justify-between border-b border-[#F0EAE3] px-5 py-4 sm:px-6">
                            <div className="flex items-center gap-3">
                                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FFF0E5] text-[#FF7200]">
                                    {editingCategory ? (
                                        <IconPencil size={19} />
                                    ) : (
                                        <IconCategory size={19} />
                                    )}
                                </div>

                                <div>
                                    <h2 className="text-[14px] font-bold text-[#24211D]">
                                        {editingCategory
                                            ? "Edit Category"
                                            : "Add New Category"}
                                    </h2>
                                    <p className="mt-0.5 text-[10px] text-[#999087]">
                                        Manage category details, image and icon.
                                    </p>
                                </div>
                            </div>

                            <button
                                type="button"
                                onClick={closeModal}
                                disabled={saving}
                                aria-label="Close modal"
                                className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#EEE7DF] bg-white text-[#777067] transition hover:border-red-200 hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
                            >
                                <IconX size={16} />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit}>
                            <div className="max-h-[70vh] space-y-4 overflow-y-auto px-5 py-5 sm:px-6">
                                <div>
                                    <label className="mb-1.5 block text-[10px] font-bold text-[#4A443D]">
                                        Category Name <span className="text-red-500">*</span>
                                    </label>

                                    <div className="relative">
                                        <IconCategory
                                            size={15}
                                            className="absolute left-3 top-1/2 -translate-y-1/2 text-[#A69B8E]"
                                        />
                                        <input
                                            type="text"
                                            name="name"
                                            value={formData.name}
                                            onChange={handleInputChange}
                                            placeholder="e.g. Design & Build"
                                            required
                                            maxLength={100}
                                            className="h-10 w-full rounded-lg border border-[#EAE3DA] bg-white pl-9 pr-3 text-[11px] font-medium text-[#29251F] outline-none transition placeholder:font-normal placeholder:text-[#AAA196] focus:border-[#FF7200] focus:ring-2 focus:ring-[#FF7200]/10"
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label className="mb-1.5 block text-[10px] font-bold text-[#4A443D]">
                                        Category Slug
                                    </label>

                                    <div className="relative">
                                        <IconLink
                                            size={15}
                                            className="absolute left-3 top-1/2 -translate-y-1/2 text-[#A69B8E]"
                                        />
                                        <input
                                            type="text"
                                            name="slug"
                                            value={formData.slug}
                                            onChange={handleInputChange}
                                            placeholder="design-build"
                                            maxLength={120}
                                            className="h-10 w-full rounded-lg border border-[#EAE3DA] bg-white pl-9 pr-3 text-[11px] font-medium text-[#29251F] outline-none transition placeholder:font-normal placeholder:text-[#AAA196] focus:border-[#FF7200] focus:ring-2 focus:ring-[#FF7200]/10"
                                        />
                                    </div>

                                    <p className="mt-1 text-[9px] text-[#A39A8F]">
                                        Automatically generated from category name. You can edit it.
                                    </p>
                                </div>

                                <div>
                                    <label className="mb-1.5 block text-[10px] font-bold text-[#4A443D]">
                                        Description
                                    </label>

                                    <div className="relative">
                                        <IconAlignLeft
                                            size={15}
                                            className="absolute left-3 top-3 text-[#A69B8E]"
                                        />
                                        <textarea
                                            name="description"
                                            value={formData.description}
                                            onChange={handleInputChange}
                                            placeholder="Enter category description..."
                                            rows={3}
                                            maxLength={1000}
                                            className="w-full resize-y rounded-lg border border-[#EAE3DA] bg-white py-2.5 pl-9 pr-3 text-[11px] font-medium text-[#29251F] outline-none transition placeholder:font-normal placeholder:text-[#AAA196] focus:border-[#FF7200] focus:ring-2 focus:ring-[#FF7200]/10"
                                        />
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                    <div>
                                        <label className="mb-1.5 block text-[10px] font-bold text-[#4A443D]">
                                            Category Image
                                        </label>

                                        <div className="flex flex-col gap-3">
                                            <div className="flex h-32 w-full items-center justify-center overflow-hidden rounded-xl border border-dashed border-[#E5D8CA] bg-[#FFFAF5]">
                                                {imagePreview ? (
                                                    <img
                                                        src={imagePreview}
                                                        alt="Category preview"
                                                        className="h-full w-full object-cover"
                                                    />
                                                ) : (
                                                    <div className="flex flex-col items-center gap-1 text-[#B5A99B]">
                                                        <IconPhoto size={30} />
                                                        <span className="text-[9px]">
                                                            No Image Selected
                                                        </span>
                                                    </div>
                                                )}
                                            </div>

                                            <label className="flex h-9 cursor-pointer items-center justify-center gap-2 rounded-lg border border-[#EAE3DA] bg-white px-3 text-[10px] font-semibold text-[#625B51] transition hover:border-[#FF7200] hover:bg-[#FFF8F3] hover:text-[#FF7200]">
                                                <IconPhoto size={15} />
                                                Choose Image

                                                <input
                                                    ref={fileInputRef}
                                                    type="file"
                                                    accept="image/png,image/jpeg,image/webp"
                                                    onChange={handleImageChange}
                                                    className="hidden"
                                                />
                                            </label>

                                            <p className="text-[9px] text-[#A39A8F]">
                                                JPG, PNG or WEBP. Maximum 2MB.
                                            </p>

                                            {imagePreview && (
                                                <button
                                                    type="button"
                                                    onClick={removeImage}
                                                    className="text-left text-[9px] font-semibold text-red-500 hover:underline"
                                                >
                                                    Remove Image
                                                </button>
                                            )}
                                        </div>
                                    </div>

                                    <div>
                                        <label className="mb-1.5 block text-[10px] font-bold text-[#4A443D]">
                                            Category Icon
                                        </label>

                                        <div className="flex h-32 flex-col items-center justify-center rounded-xl border border-[#F0E5D9] bg-[#FFFAF5]">
                                            {(() => {
                                                const SelectedIcon = getCategoryIcon(formData.icon);

                                                return (
                                                    <SelectedIcon
                                                        size={42}
                                                        stroke={1.5}
                                                        className="text-[#FF7200]"
                                                    />
                                                );
                                            })()}

                                            <span className="mt-2 text-[10px] font-semibold text-[#5B5146]">
                                                {ICON_OPTIONS.find(
                                                    (item) => item.value === formData.icon
                                                )?.label || "Category"}
                                            </span>
                                        </div>

                                        <select
                                            name="icon"
                                            value={formData.icon}
                                            onChange={handleInputChange}
                                            className="mt-3 h-9 w-full rounded-lg border border-[#EAE3DA] bg-white px-3 text-[10px] font-semibold text-[#39332C] outline-none transition focus:border-[#FF7200] focus:ring-2 focus:ring-[#FF7200]/10"
                                        >
                                            {ICON_OPTIONS.map((item) => (
                                                <option
                                                    key={item.value}
                                                    value={item.value}
                                                >
                                                    {item.label}
                                                </option>
                                            ))}
                                        </select>

                                        <p className="mt-2 text-[9px] text-[#A39A8F]">
                                            Choose an icon for your category.
                                        </p>
                                    </div>
                                </div>

                                <div>
                                    <label className="mb-1.5 block text-[10px] font-bold text-[#4A443D]">
                                        Category Status
                                    </label>

                                    <select
                                        name="status"
                                        value={formData.status}
                                        onChange={handleInputChange}
                                        className="h-10 w-full rounded-lg border border-[#EAE3DA] bg-white px-3 text-[11px] font-semibold text-[#39332C] outline-none transition focus:border-[#FF7200] focus:ring-2 focus:ring-[#FF7200]/10"
                                    >
                                        <option value="1">Active</option>
                                        <option value="0">Inactive</option>
                                    </select>
                                </div>

                                <div>
                                    <label className="mb-1.5 block text-[10px] font-bold text-[#4A443D]">
                                        Sort Order
                                    </label>

                                    <input
                                        type="number"
                                        name="sortOrder"
                                        min="0"
                                        value={formData.sortOrder}
                                        onChange={handleInputChange}
                                        className="h-10 w-full rounded-lg border border-[#EAE3DA] bg-white px-3 text-[11px] font-medium text-[#29251F] outline-none focus:border-[#FF7200] focus:ring-2 focus:ring-[#FF7200]/10"
                                    />
                                </div>

                                <div className="rounded-lg border border-[#F2E4D8] bg-[#FFFAF5] px-3 py-2.5">
                                    <p className="text-[9px] leading-5 text-[#87796B]">
                                        Categories organize related services on your website. Individual services can be assigned to these categories.
                                    </p>
                                </div>
                            </div>

                            <div className="flex flex-col-reverse gap-2 border-t border-[#F0EAE3] bg-[#FFFEFC] px-5 py-4 sm:flex-row sm:justify-end sm:px-6">
                                <button
                                    type="button"
                                    onClick={closeModal}
                                    disabled={saving}
                                    className="inline-flex h-10 items-center justify-center rounded-lg border border-[#EAE3DA] bg-white px-5 text-[10px] font-bold text-[#625B51] transition hover:bg-[#F9F6F2] disabled:opacity-50"
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    disabled={saving}
                                    className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-[#FF7200] px-5 text-[10px] font-bold text-white shadow-sm shadow-orange-200 transition hover:bg-[#E96500] disabled:cursor-not-allowed disabled:opacity-60"
                                >
                                    {saving ? (
                                        <IconLoader2 size={15} className="animate-spin" />
                                    ) : (
                                        <IconDeviceFloppy size={15} />
                                    )}

                                    {saving
                                        ? "Saving..."
                                        : editingCategory
                                            ? "Update Category"
                                            : "Create Category"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
