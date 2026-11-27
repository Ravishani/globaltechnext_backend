
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import Swal from "sweetalert2";

import {
    IconRefresh,
    IconAlertCircle,
    IconMail,
    IconPhone,
    IconUser,
    IconEye,
    IconTrash,
    IconX,
    IconInbox,
    IconCheck,
    IconClock,
    IconLoader2,
    IconBuilding,
    IconCurrencyRupee,
    IconMessage,
    IconPencil,
    IconDeviceFloppy,
    IconBriefcase,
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
    process.env.NEXT_PUBLIC_API_URL?.replace(/\/+$/, "");

const STATUS_OPTIONS = [
    { label: "New", value: "new" },
    { label: "Contacted", value: "contacted" },
    { label: "In Progress", value: "in-progress" },
    { label: "Completed", value: "completed" },
    { label: "Cancelled", value: "cancelled" },
];

const STATUS_LABELS = {
    new: "New",
    contacted: "Contacted",
    "in-progress": "In Progress",
    completed: "Completed",
    cancelled: "Cancelled",
};

const STATUS_STYLES = {
    new: "border-orange-200 bg-orange-50 text-orange-700",
    contacted: "border-blue-200 bg-blue-50 text-blue-700",
    "in-progress": "border-amber-200 bg-amber-50 text-amber-700",
    completed: "border-green-200 bg-green-50 text-green-700",
    cancelled: "border-red-200 bg-red-50 text-red-600",
};

const swalTheme = {
    confirmButtonColor: "#FF7200",
    cancelButtonColor: "#EAE3DA",
    buttonsStyling: true,
};

const getStatus = (status) => {
    const value = String(status || "new").toLowerCase();

    return STATUS_LABELS[value] ? value : "new";
};

const getStatusLabel = (status) => STATUS_LABELS[getStatus(status)];

const getStatusStyle = (status) =>
    STATUS_STYLES[getStatus(status)] ||
    "border-[#E9E3DA] bg-[#FAF9F6] text-[#625B51]";

const formatDate = (date) => {
    if (!date) return "—";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) return "—";

    return parsedDate.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
    });
};

const formatDateTime = (date) => {
    if (!date) return "—";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) return "—";

    return parsedDate.toLocaleString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
    });
};

const getPhone = (enquiry) =>
    enquiry.fullPhone ||
    `${enquiry.countryCode || ""} ${enquiry.phone || ""}`.trim() ||
    "—";

export default function EnquiriesPage() {
    const router = useRouter();

    const [enquiries, setEnquiries] = useState([]);
    const [loading, setLoading] = useState(true);
    const [deleting, setDeleting] = useState(false);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [selectedEnquiry, setSelectedEnquiry] = useState(null);

    const [editData, setEditData] = useState({
        status: "new",
        isRead: true,
        adminNote: "",
    });

    useEffect(() => {
        const toastCookie = document.cookie
            .split("; ")
            .find((cookie) => cookie.startsWith("auth_toast="));

        if (toastCookie) {
            const message = decodeURIComponent(
                toastCookie.substring("auth_toast=".length)
            );

            toast.error(message);

            document.cookie =
                "auth_toast=; path=/; max-age=0; SameSite=Lax";
        }
    }, []);

    const fetchEnquiries = useCallback(async () => {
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

            const response = await fetch(`${apiUrl}/api/enquiries`, {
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

                localStorage.removeItem("user");
                localStorage.removeItem("token");
                sessionStorage.removeItem("user");
                sessionStorage.removeItem("token");

                router.replace("/admin/auth");
                return;
            }

            if (response.status === 403) {
                throw new Error(result.message || "Access denied.");
            }

            if (!response.ok || !result.success) {
                throw new Error(
                    result.message || "Unable to fetch enquiries."
                );
            }

            setEnquiries(
                Array.isArray(result.enquiries)
                    ? result.enquiries
                    : Array.isArray(result.data)
                        ? result.data
                        : []
            );
        } catch (err) {
            console.error("Fetch Enquiries Error:", err);
            setError(err.message || "Something went wrong.");
        } finally {
            setLoading(false);
        }
    }, [router]);

    useEffect(() => {
        fetchEnquiries();
    }, [fetchEnquiries]);

    const openDetails = (enquiry) => {
        setSelectedEnquiry(enquiry);

        setEditData({
            status: getStatus(enquiry.status),
            isRead: true,
            adminNote: enquiry.adminNote || "",
        });

        if (!enquiry.isRead) {
            markAsRead(enquiry);
        }
    };

    const closeDetails = () => {
        if (saving) return;

        setSelectedEnquiry(null);
    };

    const markAsRead = async (enquiry) => {
        if (enquiry.isRead) return;

        const apiUrl = getApiUrl();
        const token = getToken();

        if (!apiUrl || !token) return;

        try {
            const response = await fetch(
                `${apiUrl}/api/enquiries/${enquiry._id || enquiry.id}`,
                {
                    method: "PATCH",
                    headers: {
                        Authorization: `Bearer ${token}`,
                        Accept: "application/json",
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({
                        isRead: true,
                    }),
                }
            );

            const result = await response.json();

            if (!response.ok || !result.success) {
                return;
            }

            setEnquiries((previous) =>
                previous.map((item) =>
                    String(item._id || item.id) ===
                    String(enquiry._id || enquiry.id)
                        ? { ...item, isRead: true }
                        : item
                )
            );

            setSelectedEnquiry((previous) =>
                previous
                    ? { ...previous, isRead: true }
                    : previous
            );
        } catch (err) {
            console.error("Mark Read Error:", err);
        }
    };

    const handleSaveDetails = async (event) => {
        event.preventDefault();

        if (saving || !selectedEnquiry) return;

        const apiUrl = getApiUrl();
        const token = getToken();

        if (!apiUrl || !token) {
            router.replace("/admin/auth");
            return;
        }

        setSaving(true);

        try {
            const enquiryId =
                selectedEnquiry._id || selectedEnquiry.id;

            const response = await fetch(
                `${apiUrl}/api/enquiries/${enquiryId}`,
                {
                    method: "PATCH",
                    headers: {
                        Authorization: `Bearer ${token}`,
                        Accept: "application/json",
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({
                        status: editData.status,
                        isRead: editData.isRead,
                        adminNote: editData.adminNote,
                    }),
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
                    result.message || "Unable to update enquiry."
                );
            }

            const updatedEnquiry =
                result.enquiry ||
                result.data ||
                {
                    ...selectedEnquiry,
                    status: editData.status,
                    isRead: editData.isRead,
                    adminNote: editData.adminNote,
                };

            setEnquiries((previous) =>
                previous.map((item) =>
                    String(item._id || item.id) === String(enquiryId)
                        ? {
                            ...item,
                            ...updatedEnquiry,
                            status: editData.status,
                            isRead: editData.isRead,
                            adminNote: editData.adminNote,
                        }
                        : item
                )
            );

            setSelectedEnquiry((previous) => ({
                ...previous,
                ...updatedEnquiry,
                status: editData.status,
                isRead: editData.isRead,
                adminNote: editData.adminNote,
            }));

            toast.success("Enquiry updated successfully.");
        } catch (err) {
            console.error("Update Enquiry Error:", err);
            toast.error(err.message || "Unable to update enquiry.");
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async (enquiry) => {
        if (deleting) return;

        const confirmation = await Swal.fire({
            ...swalTheme,
            title: "Delete Enquiry?",
            html: `Are you sure you want to delete the enquiry from <strong>${enquiry.name || "this customer"}</strong>?<br/><small>This action cannot be undone.</small>`,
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
            const apiUrl = getApiUrl();
            const token = getToken();

            if (!apiUrl || !token) {
                router.replace("/admin/auth");
                return;
            }

            const response = await fetch(
                `${apiUrl}/api/enquiries/${enquiry._id || enquiry.id}`,
                {
                    method: "DELETE",
                    headers: {
                        Authorization: `Bearer ${token}`,
                        Accept: "application/json",
                    },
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
                    result.message || "Failed to delete enquiry."
                );
            }

            const deletedId = String(enquiry._id || enquiry.id);

            setEnquiries((previous) =>
                previous.filter(
                    (item) =>
                        String(item._id || item.id) !== deletedId
                )
            );

            if (
                selectedEnquiry &&
                String(selectedEnquiry._id || selectedEnquiry.id) === deletedId
            ) {
                setSelectedEnquiry(null);
            }

            toast.success("Enquiry deleted successfully.");
        } catch (err) {
            console.error("Delete Enquiry Error:", err);
            toast.error(err.message || "Unable to delete enquiry.");
        } finally {
            setDeleting(false);
        }
    };

    const handleBulkDelete = async (selectedEnquiries) => {
        if (!selectedEnquiries.length || deleting) return;

        const confirmation = await Swal.fire({
            ...swalTheme,
            title: "Delete Selected Enquiries?",
            html: `You are about to delete <strong>${selectedEnquiries.length}</strong> enquiry(s).<br/><small>This action cannot be undone.</small>`,
            icon: "warning",
            showCancelButton: true,
            confirmButtonText: "Yes, Delete All",
            cancelButtonText: "Cancel",
            reverseButtons: true,
            focusCancel: true,
        });

        if (!confirmation.isConfirmed) return;

        const apiUrl = getApiUrl();
        const token = getToken();

        if (!apiUrl || !token) {
            router.replace("/admin/auth");
            throw new Error("Please login again.");
        }

        setDeleting(true);

        try {
            const results = await Promise.all(
                selectedEnquiries.map(async (enquiry) => {
                    const response = await fetch(
                        `${apiUrl}/api/enquiries/${enquiry._id || enquiry.id}`,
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
                            `${enquiry.name}: ${
                                result.message || "Delete failed"
                            }`
                        );
                    }

                    return String(enquiry._id || enquiry.id);
                })
            );

            const deletedIds = new Set(results);

            setEnquiries((previous) =>
                previous.filter(
                    (item) =>
                        !deletedIds.has(String(item._id || item.id))
                )
            );

            if (
                selectedEnquiry &&
                deletedIds.has(
                    String(selectedEnquiry._id || selectedEnquiry.id)
                )
            ) {
                setSelectedEnquiry(null);
            }

            await Swal.fire({
                ...swalTheme,
                title: "Enquiries Deleted!",
                text: `${results.length} enquiry(s) deleted successfully.`,
                icon: "success",
                timer: 1800,
                showConfirmButton: false,
            });
        } catch (err) {
            console.error("Bulk Delete Error:", err);
            toast.error(err.message || "Unable to delete enquiries.");
            await fetchEnquiries();
        } finally {
            setDeleting(false);
        }
    };

    const columns = useMemo(
        () => [
            {
                accessorKey: "name",
                header: "Customer",
                cell: ({ row }) => {
                    const enquiry = row.original;

                    return (
                        <div className="flex min-w-[160px] items-center gap-2.5">
                            <div className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#FFE0CA] bg-[#FFF0E5] text-[#FF7200]">
                                <IconUser size={17} stroke={1.8} />

                                {!enquiry.isRead && (
                                    <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full border-2 border-white bg-[#FF7200]" />
                                )}
                            </div>

                            <div className="min-w-0">
                                <p className="truncate text-[11px] font-semibold text-[#29251F]">
                                    {enquiry.name || "Unnamed"}
                                </p>

                                <p className="mt-0.5 text-[9px] text-[#999087]">
                                    {enquiry.isRead ? "Read" : "Unread"}
                                </p>
                            </div>
                        </div>
                    );
                },
            },
            {
                accessorKey: "email",
                header: "Email Address",
                cell: ({ getValue }) => (
                    <div className="flex min-w-[170px] items-center gap-2 text-[10px] text-[#655D53]">
                        <IconMail size={13} className="shrink-0 text-[#A79D90]" />
                        <span>{getValue() || "—"}</span>
                    </div>
                ),
            },
            {
                accessorKey: "phone",
                header: "Phone",
                cell: ({ row }) => (
                    <div className="flex min-w-[130px] items-center gap-2 text-[10px] text-[#655D53]">
                        <IconPhone size={13} className="shrink-0 text-[#A79D90]" />
                        {getPhone(row.original)}
                    </div>
                ),
            },
            {
                accessorKey: "company",
                header: "Company",
                cell: ({ getValue }) => (
                    <div className="flex min-w-[120px] items-center gap-2 text-[10px] text-[#655D53]">
                        <IconBuilding
                            size={13}
                            className="shrink-0 text-[#A79D90]"
                        />
                        <span>{getValue() || "—"}</span>
                    </div>
                ),
            },
            {
                accessorKey: "service",
                header: "Service",
                cell: ({ getValue }) => (
                    <div className="flex min-w-[130px] items-center gap-2 text-[10px] text-[#655D53]">
                        <IconBriefcase
                            size={13}
                            className="shrink-0 text-[#A79D90]"
                        />
                        <span>{getValue() || "—"}</span>
                    </div>
                ),
            },
            {
                accessorKey: "budget",
                header: "Budget",
                cell: ({ getValue }) => (
                    <span className="whitespace-nowrap text-[10px] font-medium text-[#655D53]">
                        {getValue() || "—"}
                    </span>
                ),
            },
            {
                accessorKey: "status",
                header: "Status",
                cell: ({ getValue }) => {
                    const status = getStatus(getValue());

                    return (
                        <span
                            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[9px] font-semibold ${getStatusStyle(status)}`}
                        >
                            <span className="h-1.5 w-1.5 rounded-full bg-current" />
                            {getStatusLabel(status)}
                        </span>
                    );
                },
            },
            {
                accessorKey: "createdAt",
                header: "Received Date",
                cell: ({ row }) => (
                    <span className="whitespace-nowrap text-[10px] text-[#756D62]">
                        {formatDate(row.original.createdAt || row.original.created_at)}
                    </span>
                ),
            },
            {
                id: "actions",
                header: "Actions",
                enableSorting: false,
                cell: ({ row }) => (
                    <div className="flex items-center gap-1.5">
                        <button
                            type="button"
                            onClick={() => openDetails(row.original)}
                            title="View enquiry"
                            aria-label="View enquiry"
                            className="flex h-7 w-7 items-center justify-center rounded-md border border-[#F0DFD1] bg-[#FFF9F4] text-[#81796F] transition hover:border-[#FF7200]/40 hover:bg-[#FFF0E4] hover:text-[#FF7200]"
                        >
                            <IconEye size={14} />
                        </button>

                        <button
                            type="button"
                            onClick={() => handleDelete(row.original)}
                            title="Delete enquiry"
                            aria-label="Delete enquiry"
                            disabled={deleting}
                            className="flex h-7 w-7 items-center justify-center rounded-md border border-[#F0DFD1] bg-[#FFF9F4] text-[#81796F] transition hover:border-red-200 hover:bg-red-50 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                            <IconTrash size={14} />
                        </button>
                    </div>
                ),
            },
        ],
        [deleting, selectedEnquiry]
    );

    const exportColumns = useMemo(
        () => [
            { header: "ID", accessor: "_id" },
            { header: "Name", accessor: "name" },
            { header: "Email", accessor: "email" },
            { header: "Country Code", accessor: "countryCode" },
            { header: "Phone", accessor: "phone" },
            { header: "Full Phone", accessor: "fullPhone" },
            { header: "Company", accessor: "company" },
            { header: "Service", accessor: "service" },
            { header: "Budget", accessor: "budget" },
            { header: "Message", accessor: "message" },
            { header: "Status", accessor: "status" },
            { header: "Read", accessor: "isRead" },
            { header: "Admin Note", accessor: "adminNote" },
            { header: "Received Date", accessor: "createdAt" },
        ],
        []
    );

    const newEnquiries = enquiries.filter(
        (item) => getStatus(item.status) === "new"
    ).length;

    const inProgressEnquiries = enquiries.filter(
        (item) =>
            ["contacted", "in-progress"].includes(getStatus(item.status))
    ).length;

    const completedEnquiries = enquiries.filter(
        (item) => getStatus(item.status) === "completed"
    ).length;

    const unreadEnquiries = enquiries.filter(
        (item) => !item.isRead
    ).length;

    return (
        <div className="space-y-5 p-4 sm:p-5 lg:p-6">

            {/* Page Header */}
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#FFE3CF] bg-[#FFF0E5] text-[#FF7200]">
                        <IconInbox size={20} stroke={1.8} />
                    </div>

                    <div>
                        <h1 className="text-[18px] font-bold tracking-tight text-[#191815]">
                            Enquiries Management
                        </h1>

                        <p className="mt-0.5 text-[10px] text-[#8A8378]">
                            Manage customer enquiries, follow-ups and messages.
                        </p>
                    </div>
                </div>

                <button
                    type="button"
                    onClick={fetchEnquiries}
                    disabled={loading}
                    className="inline-flex h-9 items-center justify-center gap-2 self-start rounded-lg border border-[#E9E3DA] bg-white px-3 text-[10px] font-semibold text-[#625B51] transition hover:border-[#FF7200]/50 hover:bg-[#FFF8F3] hover:text-[#FF7200] disabled:opacity-50 sm:self-auto"
                >
                    <IconRefresh
                        size={15}
                        className={loading ? "animate-spin" : ""}
                    />
                    Refresh
                </button>
            </div>

            {/* Error */}
            {error && (
                <div className="flex items-center justify-between gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3">
                    <div className="flex items-center gap-2 text-red-600">
                        <IconAlertCircle size={17} />
                        <p className="text-[11px] font-medium">{error}</p>
                    </div>

                    <button
                        type="button"
                        onClick={fetchEnquiries}
                        className="text-[10px] font-bold text-red-600 hover:underline"
                    >
                        Retry
                    </button>
                </div>
            )}

            {/* Statistics */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-5">
                <div className="rounded-xl border border-[#EAE5DD] bg-white p-3.5 shadow-[0_2px_10px_rgba(35,27,15,0.025)]">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-[10px] font-medium text-[#8E857A]">
                                Total Enquiries
                            </p>

                            <p className="mt-1 text-[21px] font-bold tracking-tight text-[#28231D]">
                                {loading ? "—" : enquiries.length}
                            </p>
                        </div>

                        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#FFF0E5] text-[#FF7200]">
                            <IconInbox size={18} />
                        </div>
                    </div>

                    <p className="mt-2 text-[9px] text-[#A39A8F]">
                        All submissions
                    </p>
                </div>

                <div className="rounded-xl border border-[#EAE5DD] bg-white p-3.5 shadow-[0_2px_10px_rgba(35,27,15,0.025)]">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-[10px] font-medium text-[#8E857A]">
                                Unread
                            </p>

                            <p className="mt-1 text-[21px] font-bold tracking-tight text-red-600">
                                {loading ? "—" : unreadEnquiries}
                            </p>
                        </div>

                        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-red-50 text-red-600">
                            <IconMail size={18} />
                        </div>
                    </div>

                    <p className="mt-2 text-[9px] text-[#A39A8F]">
                        Unread submissions
                    </p>
                </div>

                <div className="rounded-xl border border-[#EAE5DD] bg-white p-3.5 shadow-[0_2px_10px_rgba(35,27,15,0.025)]">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-[10px] font-medium text-[#8E857A]">
                                New
                            </p>

                            <p className="mt-1 text-[21px] font-bold tracking-tight text-[#FF7200]">
                                {loading ? "—" : newEnquiries}
                            </p>
                        </div>

                        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-orange-50 text-orange-600">
                            <IconMessage size={18} />
                        </div>
                    </div>

                    <p className="mt-2 text-[9px] text-[#A39A8F]">
                        Awaiting initial contact
                    </p>
                </div>

                <div className="rounded-xl border border-[#EAE5DD] bg-white p-3.5 shadow-[0_2px_10px_rgba(35,27,15,0.025)]">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-[10px] font-medium text-[#8E857A]">
                                In Progress
                            </p>

                            <p className="mt-1 text-[21px] font-bold tracking-tight text-amber-600">
                                {loading ? "—" : inProgressEnquiries}
                            </p>
                        </div>

                        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-amber-50 text-amber-600">
                            <IconClock size={18} />
                        </div>
                    </div>

                    <p className="mt-2 text-[9px] text-[#A39A8F]">
                        Contacted or being handled
                    </p>
                </div>

                <div className="rounded-xl border border-[#EAE5DD] bg-white p-3.5 shadow-[0_2px_10px_rgba(35,27,15,0.025)]">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-[10px] font-medium text-[#8E857A]">
                                Completed
                            </p>

                            <p className="mt-1 text-[21px] font-bold tracking-tight text-green-700">
                                {loading ? "—" : completedEnquiries}
                            </p>
                        </div>

                        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-green-50 text-green-600">
                            <IconCheck size={18} />
                        </div>
                    </div>

                    <p className="mt-2 text-[9px] text-[#A39A8F]">
                        Successfully completed
                    </p>
                </div>
            </div>

            {/* Enquiries Table */}
            <DataTable
                title="All Enquiries"
                description="View, search, filter, export and manage customer enquiries."
                columns={columns}
                data={enquiries}
                loading={loading}
                filterKey="status"
                filterOptions={STATUS_OPTIONS}
                searchPlaceholder="Search name, email, phone, company, service..."
                exportFileName="globaltechnext-enquiries"
                exportColumns={exportColumns}
                defaultPageSize={10}
                pageSizeOptions={[5, 10, 25, 50, 100]}
                onBulkDelete={handleBulkDelete}
                onRefresh={fetchEnquiries}
                emptyMessage="No customer enquiries found."
            />

            {/* Enquiry Details Modal */}
            {selectedEnquiry && (
                <div
                    className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-[#17130F]/50 p-3 backdrop-blur-[3px] sm:p-5"
                    onMouseDown={(event) => {
                        if (event.target === event.currentTarget) {
                            closeDetails();
                        }
                    }}
                >
                    <div className="my-auto w-full max-w-[650px] overflow-hidden rounded-2xl border border-[#EEE5DB] bg-white shadow-[0_20px_70px_rgba(0,0,0,0.18)]">

                        {/* Modal Header */}
                        <div className="flex items-center justify-between border-b border-[#F0EAE3] px-5 py-4 sm:px-6">
                            <div className="flex items-center gap-3">
                                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FFF0E5] text-[#FF7200]">
                                    <IconMessage size={19} />
                                </div>

                                <div>
                                    <h2 className="text-[14px] font-bold text-[#24211D]">
                                        Enquiry Details
                                    </h2>

                                    <p className="mt-0.5 text-[10px] text-[#999087]">
                                        View and update customer enquiry
                                    </p>
                                </div>
                            </div>

                            <button
                                type="button"
                                onClick={closeDetails}
                                disabled={saving}
                                aria-label="Close modal"
                                className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#EEE7DF] bg-white text-[#777067] transition hover:border-red-200 hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
                            >
                                <IconX size={16} />
                            </button>
                        </div>

                        <form onSubmit={handleSaveDetails}>
                            <div className="max-h-[70vh] space-y-4 overflow-y-auto px-5 py-5 sm:px-6">

                                {/* Customer */}
                                <div className="flex items-center gap-3 rounded-xl border border-[#F0EAE3] bg-[#FFFCF9] p-3.5">
                                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#FFF0E5] text-[#FF7200]">
                                        <IconUser size={21} />
                                    </div>

                                    <div className="min-w-0 flex-1">
                                        <p className="text-[13px] font-bold text-[#29251F]">
                                            {selectedEnquiry.name || "Unknown"}
                                        </p>

                                        <p className="mt-1 text-[10px] text-[#999087]">
                                            ID: {selectedEnquiry._id || selectedEnquiry.id}
                                        </p>
                                    </div>

                                    <span
                                        className={`shrink-0 rounded-full border px-2.5 py-1 text-[9px] font-semibold ${getStatusStyle(selectedEnquiry.status)}`}
                                    >
                                        {getStatusLabel(selectedEnquiry.status)}
                                    </span>
                                </div>

                                {/* Contact */}
                                <div>
                                    <h3 className="mb-2 text-[10px] font-bold uppercase tracking-wider text-[#A09689]">
                                        Contact Information
                                    </h3>

                                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                        <div className="rounded-lg border border-[#EEE8E0] p-3">
                                            <div className="flex items-center gap-2 text-[#A09689]">
                                                <IconMail size={14} />
                                                <span className="text-[9px] font-semibold">
                                                    Email
                                                </span>
                                            </div>

                                            <p className="mt-2 break-all text-[11px] font-medium text-[#39332C]">
                                                {selectedEnquiry.email || "—"}
                                            </p>
                                        </div>

                                        <div className="rounded-lg border border-[#EEE8E0] p-3">
                                            <div className="flex items-center gap-2 text-[#A09689]">
                                                <IconPhone size={14} />
                                                <span className="text-[9px] font-semibold">
                                                    Phone
                                                </span>
                                            </div>

                                            <p className="mt-2 text-[11px] font-medium text-[#39332C]">
                                                {getPhone(selectedEnquiry)}
                                            </p>
                                        </div>

                                        <div className="rounded-lg border border-[#EEE8E0] p-3">
                                            <div className="flex items-center gap-2 text-[#A09689]">
                                                <IconBuilding size={14} />
                                                <span className="text-[9px] font-semibold">
                                                    Company
                                                </span>
                                            </div>

                                            <p className="mt-2 text-[11px] font-medium text-[#39332C]">
                                                {selectedEnquiry.company || "—"}
                                            </p>
                                        </div>

                                        <div className="rounded-lg border border-[#EEE8E0] p-3">
                                            <div className="flex items-center gap-2 text-[#A09689]">
                                                <IconBriefcase size={14} />
                                                <span className="text-[9px] font-semibold">
                                                    Service
                                                </span>
                                            </div>

                                            <p className="mt-2 text-[11px] font-medium text-[#39332C]">
                                                {selectedEnquiry.service || "—"}
                                            </p>
                                        </div>

                                        <div className="rounded-lg border border-[#EEE8E0] p-3 sm:col-span-2">
                                            <div className="flex items-center gap-2 text-[#A09689]">
                                                <IconCurrencyRupee size={14} />
                                                <span className="text-[9px] font-semibold">
                                                    Budget
                                                </span>
                                            </div>

                                            <p className="mt-2 text-[11px] font-medium text-[#39332C]">
                                                {selectedEnquiry.budget || "Not specified"}
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                {/* Message */}
                                <div>
                                    <h3 className="mb-2 text-[10px] font-bold uppercase tracking-wider text-[#A09689]">
                                        Customer Message
                                    </h3>

                                    <div className="min-h-[110px] whitespace-pre-wrap break-words rounded-lg border border-[#EEE8E0] bg-[#FFFCF9] p-3.5 text-[11px] leading-6 text-[#625B51]">
                                        {selectedEnquiry.message || "No message provided."}
                                    </div>
                                </div>

                                {/* Received */}
                                <div className="flex items-center justify-between gap-3 rounded-lg bg-[#F9F7F3] px-3.5 py-3">
                                    <span className="text-[10px] font-semibold text-[#8E857A]">
                                        Received
                                    </span>

                                    <span className="text-[10px] font-bold text-[#39332C]">
                                        {formatDateTime(
                                            selectedEnquiry.createdAt ||
                                            selectedEnquiry.created_at
                                        )}
                                    </span>
                                </div>

                                {/* Status */}
                                <div>
                                    <label className="mb-1.5 block text-[10px] font-bold text-[#4A443D]">
                                        Enquiry Status
                                    </label>

                                    <select
                                        value={editData.status}
                                        onChange={(event) =>
                                            setEditData((previous) => ({
                                                ...previous,
                                                status: event.target.value,
                                            }))
                                        }
                                        className="h-10 w-full rounded-lg border border-[#EAE3DA] bg-white px-3 text-[11px] font-semibold text-[#39332C] outline-none transition focus:border-[#FF7200] focus:ring-2 focus:ring-[#FF7200]/10"
                                    >
                                        {STATUS_OPTIONS.map((status) => (
                                            <option
                                                key={status.value}
                                                value={status.value}
                                            >
                                                {status.label}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                {/* Read status */}
                                <label className="flex cursor-pointer items-center gap-2.5 rounded-lg border border-[#EEE8E0] px-3.5 py-3">
                                    <input
                                        type="checkbox"
                                        checked={editData.isRead}
                                        onChange={(event) =>
                                            setEditData((previous) => ({
                                                ...previous,
                                                isRead: event.target.checked,
                                            }))
                                        }
                                        className="h-4 w-4 accent-[#FF7200]"
                                    />

                                    <div>
                                        <p className="text-[10px] font-bold text-[#39332C]">
                                            Mark as read
                                        </p>

                                        <p className="mt-0.5 text-[9px] text-[#8E857A]">
                                            Toggle the enquiry read status.
                                        </p>
                                    </div>
                                </label>

                                {/* Admin Note */}
                                <div>
                                    <label className="mb-1.5 block text-[10px] font-bold text-[#4A443D]">
                                        Admin Note
                                    </label>

                                    <textarea
                                        value={editData.adminNote}
                                        onChange={(event) =>
                                            setEditData((previous) => ({
                                                ...previous,
                                                adminNote: event.target.value,
                                            }))
                                        }
                                        placeholder="Add internal notes about this enquiry..."
                                        rows={4}
                                        maxLength={5000}
                                        className="w-full resize-y rounded-lg border border-[#EAE3DA] bg-white px-3 py-2.5 text-[11px] font-medium text-[#29251F] outline-none transition placeholder:font-normal placeholder:text-[#AAA196] focus:border-[#FF7200] focus:ring-2 focus:ring-[#FF7200]/10"
                                    />
                                </div>
                            </div>

                            {/* Footer */}
                            <div className="flex flex-col-reverse gap-2 border-t border-[#F0EAE3] bg-[#FFFEFC] px-5 py-4 sm:flex-row sm:justify-between sm:px-6">
                                <button
                                    type="button"
                                    onClick={() => handleDelete(selectedEnquiry)}
                                    disabled={saving || deleting}
                                    className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-red-200 bg-white px-4 text-[10px] font-bold text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                                >
                                    <IconTrash size={14} />
                                    Delete
                                </button>

                                <div className="flex flex-col-reverse gap-2 sm:flex-row">
                                    <button
                                        type="button"
                                        onClick={closeDetails}
                                        disabled={saving}
                                        className="inline-flex h-10 items-center justify-center rounded-lg border border-[#EAE3DA] bg-white px-5 text-[10px] font-bold text-[#625B51] transition hover:bg-[#F9F6F2] disabled:opacity-50"
                                    >
                                        Close
                                    </button>

                                    <button
                                        type="submit"
                                        disabled={saving}
                                        className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-[#FF7200] px-5 text-[10px] font-bold text-white shadow-sm shadow-orange-200 transition hover:bg-[#E96500] disabled:cursor-not-allowed disabled:opacity-60"
                                    >
                                        {saving ? (
                                            <IconLoader2
                                                size={15}
                                                className="animate-spin"
                                            />
                                        ) : (
                                            <IconDeviceFloppy size={15} />
                                        )}

                                        {saving ? "Saving..." : "Save Changes"}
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
