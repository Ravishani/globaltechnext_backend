
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import Swal from "sweetalert2";

import {
    IconPlus,
    IconPencil,
    IconTrash,
    IconUser,
    IconUsers,
    IconRefresh,
    IconAlertCircle,
    IconMail,
    IconPhone,
    IconX,
    IconLock,
    IconShieldCheck,
    IconDeviceFloppy,
    IconLoader2,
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

const initialForm = {
    name: "",
    email: "",
    mobile: "",
    password: "",
    role: "user",
    status: "1",
};

const swalTheme = {
    confirmButtonColor: "#FF7200",
    cancelButtonColor: "#EAE3DA",
    buttonsStyling: true,
};

export default function UsersPage() {
    const router = useRouter();

    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [deleting, setDeleting] = useState(false);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");

    const [modalOpen, setModalOpen] = useState(false);
    const [editingUser, setEditingUser] = useState(null);
    const [formData, setFormData] = useState(initialForm);

    // Auth Toast Cookie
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

    // Fetch Users
    const fetchUsers = useCallback(async () => {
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

            const response = await fetch(`${apiUrl}/api/users`, {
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
                throw new Error(result.message || "Unable to fetch users.");
            }

            setUsers(Array.isArray(result.users) ? result.users : []);
        } catch (err) {
            console.error("Fetch Users Error:", err);
            setError(err.message || "Something went wrong.");
        } finally {
            setLoading(false);
        }
    }, [router]);

    useEffect(() => {
        fetchUsers();
    }, [fetchUsers]);

    // Add User Modal
    const openAddModal = () => {
        setEditingUser(null);
        setFormData(initialForm);
        setModalOpen(true);
    };

    // Edit User Modal
    const handleEdit = (user) => {
        setEditingUser(user);

        setFormData({
            name: user.name || "",
            email: user.email || "",
            mobile: user.mobile || "",
            password: "",
            role: user.role || "user",
            status:
                user.status === "Active" || user.status === 1
                    ? "1"
                    : "0",
        });

        setModalOpen(true);
    };

    const closeModal = () => {
        if (saving) return;

        setModalOpen(false);
        setEditingUser(null);
        setFormData(initialForm);
    };

    const handleInputChange = (event) => {
        const { name, value } = event.target;

        setFormData((previous) => ({
            ...previous,
            [name]: value,
        }));
    };

    // Save User
    const handleSubmit = async (event) => {
        event.preventDefault();

        if (saving) return;

        const apiUrl = getApiUrl();
        const token = getToken();

        if (!apiUrl || !token) {
            router.replace("/admin/auth");
            return;
        }

        if (!formData.name.trim() || !formData.email.trim()) {
            toast.error("Please enter name and email.");
            return;
        }

        if (!editingUser && !formData.password.trim()) {
            toast.error("Please enter a password.");
            return;
        }

        if (formData.password && formData.password.length < 8) {
            toast.error("Password must be at least 8 characters.");
            return;
        }

        const payload = {
            name: formData.name.trim(),
            email: formData.email.trim().toLowerCase(),
            mobile: formData.mobile.trim(),
            role: formData.role,
            status: Number(formData.status),
        };

        if (formData.password.trim()) {
            payload.password = formData.password;
        }

        setSaving(true);

        try {
            const isEditing = Boolean(editingUser);

            const response = await fetch(
                isEditing
                    ? `${apiUrl}/api/users/${editingUser.id}`
                    : `${apiUrl}/api/users`,
                {
                    method: isEditing ? "PUT" : "POST",
                    headers: {
                        Authorization: `Bearer ${token}`,
                        Accept: "application/json",
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify(payload),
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
                    result.message ||
                    (isEditing
                        ? "Unable to update user."
                        : "Unable to create user.")
                );
            }

            setModalOpen(false);
            setEditingUser(null);
            setFormData(initialForm);

            toast.success(
                isEditing
                    ? "User updated successfully."
                    : "User created successfully.",
                {
                    duration: 3000,
                }
            );

            await fetchUsers();
        } catch (err) {
            console.error("Save User Error:", err);
            toast.error(err.message || "Something went wrong.");
        } finally {
            setSaving(false);
        }
    };

    // Delete Confirmation
    const handleDelete = async (user) => {
        if (deleting) return;

        const confirmation = await Swal.fire({
            ...swalTheme,
            title: "Delete User?",
            html: `Are you sure you want to delete <strong>${user.name}</strong>?<br/><small>This action cannot be undone.</small>`,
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
                `${apiUrl}/api/users/${user.id}`,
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
                throw new Error(result.message || "Failed to delete user.");
            }

            setUsers((previous) =>
                previous.filter((item) => item.id !== user.id)
            );

            await Swal.fire({
                ...swalTheme,
                title: "Deleted!",
                text: "User has been deleted successfully.",
                icon: "success",
                timer: 1800,
                showConfirmButton: false,
            });
        } catch (err) {
            console.error("Delete User Error:", err);
            toast.error(err.message || "Unable to delete user.");
        } finally {
            setDeleting(false);
        }
    };

    // Bulk Delete
    const handleBulkDelete = async (selectedUsers) => {
        if (!selectedUsers.length || deleting) return;

        const confirmation = await Swal.fire({
            ...swalTheme,
            title: "Delete Selected Users?",
            html: `You are about to delete <strong>${selectedUsers.length}</strong> user(s).<br/><small>This action cannot be undone.</small>`,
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
                selectedUsers.map(async (user) => {
                    const response = await fetch(
                        `${apiUrl}/api/users/${user.id}`,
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
                            `${user.name}: ${result.message || "Delete failed"}`
                        );
                    }

                    return user.id;
                })
            );

            const deletedIds = new Set(results);

            setUsers((previous) =>
                previous.filter((user) => !deletedIds.has(user.id))
            );

            await Swal.fire({
                ...swalTheme,
                title: "Users Deleted!",
                text: `${results.length} user(s) deleted successfully.`,
                icon: "success",
                timer: 1800,
                showConfirmButton: false,
            });
        } catch (err) {
            console.error("Bulk Delete Error:", err);
            toast.error(err.message || "Unable to delete selected users.");
            await fetchUsers();
        } finally {
            setDeleting(false);
        }
    };

    // Table Columns
    const columns = useMemo(
        () => [
            {
                accessorKey: "name",
                header: "User",
                cell: ({ row }) => {
                    const user = row.original;

                    return (
                        <div className="flex min-w-[170px] items-center gap-2.5">
                            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#FFE0CA] bg-[#FFF0E5] text-[#FF7200]">
                                <IconUser size={17} stroke={1.8} />
                            </div>

                            <div className="min-w-0">
                                <p className="truncate text-[11px] font-semibold text-[#29251F]">
                                    {user.name || "Unnamed User"}
                                </p>
                                <p className="mt-0.5 text-[9px] text-[#999087]">
                                    ID: {String(user.id || "").slice(-8).toUpperCase()}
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
                accessorKey: "mobile",
                header: "Mobile",
                cell: ({ getValue }) => (
                    <div className="flex items-center gap-2 text-[10px] text-[#655D53]">
                        <IconPhone size={13} className="shrink-0 text-[#A79D90]" />
                        {getValue() || "—"}
                    </div>
                ),
            },
            {
                accessorKey: "role",
                header: "Role",
                cell: ({ getValue }) => {
                    const role = getValue() || "user";

                    return (
                        <span className="inline-flex rounded-md border border-[#E9E3DA] bg-[#FAF9F6] px-2.5 py-1 text-[9px] font-semibold capitalize text-[#625B51]">
                            {role}
                        </span>
                    );
                },
            },
            {
                accessorKey: "status",
                header: "Status",
                cell: ({ getValue }) => {
                    const status = getValue();
                    const isActive = status === "Active" || status === 1;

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
                accessorKey: "joined",
                header: "Joined Date",
                cell: ({ getValue }) => (
                    <span className="whitespace-nowrap text-[10px] text-[#756D62]">
                        {getValue() || "—"}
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
                            onClick={() => handleEdit(row.original)}
                            title="Edit user"
                            aria-label="Edit user"
                            className="flex h-7 w-7 items-center justify-center rounded-md border border-[#F0DFD1] bg-[#FFF9F4] text-[#81796F] transition hover:border-[#FF7200]/40 hover:bg-[#FFF0E4] hover:text-[#FF7200]"
                        >
                            <IconPencil size={14} />
                        </button>

                        <button
                            type="button"
                            onClick={() => handleDelete(row.original)}
                            title="Delete user"
                            aria-label="Delete user"
                            disabled={deleting}
                            className="flex h-7 w-7 items-center justify-center rounded-md border border-[#F0DFD1] bg-[#FFF9F4] text-[#81796F] transition hover:border-red-200 hover:bg-red-50 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-40"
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
            { header: "Name", accessor: "name" },
            { header: "Email", accessor: "email" },
            { header: "Mobile", accessor: "mobile" },
            { header: "Role", accessor: "role" },
            { header: "Status", accessor: "status" },
            { header: "Joined Date", accessor: "joined" },
        ],
        []
    );

    const activeUsers = users.filter(
        (user) => user.status === "Active" || user.status === 1
    ).length;

    const inactiveUsers = users.length - activeUsers;

    return (
        <div className="space-y-5 p-4 sm:p-5 lg:p-6">

            {/* Page Header */}
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#FFE3CF] bg-[#FFF0E5] text-[#FF7200]">
                        <IconUsers size={20} stroke={1.8} />
                    </div>

                    <div>
                        <h1 className="text-[18px] font-bold tracking-tight text-[#191815]">
                            Users Management
                        </h1>
                        <p className="mt-0.5 text-[10px] text-[#8A8378]">
                            Manage and monitor all registered users.
                        </p>
                    </div>
                </div>

                <div className="flex items-center gap-2">
                    <button
                        type="button"
                        onClick={fetchUsers}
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
                        Add New User
                    </button>
                </div>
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
                        onClick={fetchUsers}
                        className="text-[10px] font-bold text-red-600 hover:underline"
                    >
                        Retry
                    </button>
                </div>
            )}

            {/* Statistics */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div className="rounded-xl border border-[#EAE5DD] bg-white p-3.5 shadow-[0_2px_10px_rgba(35,27,15,0.025)]">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-[10px] font-medium text-[#8E857A]">Total Users</p>
                            <p className="mt-1 text-[21px] font-bold tracking-tight text-[#28231D]">
                                {loading ? "—" : users.length}
                            </p>
                        </div>
                        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#FFF0E5] text-[#FF7200]">
                            <IconUsers size={18} />
                        </div>
                    </div>
                    <p className="mt-2 text-[9px] text-[#A39A8F]">All registered accounts</p>
                </div>

                <div className="rounded-xl border border-[#EAE5DD] bg-white p-3.5 shadow-[0_2px_10px_rgba(35,27,15,0.025)]">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-[10px] font-medium text-[#8E857A]">Active Users</p>
                            <p className="mt-1 text-[21px] font-bold tracking-tight text-green-700">
                                {loading ? "—" : activeUsers}
                            </p>
                        </div>
                        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-green-50 text-green-600">
                            <IconUser size={18} />
                        </div>
                    </div>
                    <p className="mt-2 text-[9px] text-[#A39A8F]">Currently active accounts</p>
                </div>

                <div className="rounded-xl border border-[#EAE5DD] bg-white p-3.5 shadow-[0_2px_10px_rgba(35,27,15,0.025)]">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-[10px] font-medium text-[#8E857A]">Inactive Users</p>
                            <p className="mt-1 text-[21px] font-bold tracking-tight text-red-600">
                                {loading ? "—" : inactiveUsers}
                            </p>
                        </div>
                        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-red-50 text-red-500">
                            <IconUser size={18} />
                        </div>
                    </div>
                    <p className="mt-2 text-[9px] text-[#A39A8F]">Disabled or inactive accounts</p>
                </div>
            </div>

            {/* Users Table */}
            <DataTable
                title="All Users"
                description="View, search, filter, export and manage registered users."
                columns={columns}
                data={users}
                loading={loading}
                filterKey="status"
                filterOptions={[
                    { label: "Active", value: "Active" },
                    { label: "Inactive", value: "Inactive" },
                ]}
                searchPlaceholder="Search name, email, mobile..."
                exportFileName="globaltechnext-users"
                exportColumns={exportColumns}
                defaultPageSize={10}
                pageSizeOptions={[5, 10, 25, 50, 100]}
                onBulkDelete={handleBulkDelete}
                onRefresh={fetchUsers}
                emptyMessage="No registered users found."
            />

            {/* Add / Edit User Modal */}
            {modalOpen && (
                <div
                    className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-[#17130F]/50 p-3 backdrop-blur-[3px] sm:p-5"
                    onMouseDown={(event) => {
                        if (event.target === event.currentTarget) {
                            closeModal();
                        }
                    }}
                >
                    <div className="my-auto w-full max-w-[520px] overflow-hidden rounded-2xl border border-[#EEE5DB] bg-white shadow-[0_20px_70px_rgba(0,0,0,0.18)]">

                        <div className="flex items-center justify-between border-b border-[#F0EAE3] px-5 py-4 sm:px-6">
                            <div className="flex items-center gap-3">
                                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FFF0E5] text-[#FF7200]">
                                    {editingUser ? <IconPencil size={19} /> : <IconUser size={19} />}
                                </div>

                                <div>
                                    <h2 className="text-[14px] font-bold text-[#24211D]">
                                        {editingUser ? "Edit User" : "Add New User"}
                                    </h2>
                                    <p className="mt-0.5 text-[10px] text-[#999087]">
                                        {editingUser
                                            ? "Update the user's account information."
                                            : "Enter details to create a new user account."}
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
                                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

                                    <div className="sm:col-span-2">
                                        <label className="mb-1.5 block text-[10px] font-bold text-[#4A443D]">
                                            Full Name <span className="text-red-500">*</span>
                                        </label>

                                        <div className="relative">
                                            <IconUser size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#A69B8E]" />
                                            <input
                                                type="text"
                                                name="name"
                                                value={formData.name}
                                                onChange={handleInputChange}
                                                placeholder="Enter full name"
                                                required
                                                maxLength={100}
                                                autoComplete="name"
                                                className="h-10 w-full rounded-lg border border-[#EAE3DA] bg-white pl-9 pr-3 text-[11px] font-medium text-[#29251F] outline-none transition placeholder:font-normal placeholder:text-[#AAA196] focus:border-[#FF7200] focus:ring-2 focus:ring-[#FF7200]/10"
                                            />
                                        </div>
                                    </div>

                                    <div className="sm:col-span-2">
                                        <label className="mb-1.5 block text-[10px] font-bold text-[#4A443D]">
                                            Email Address <span className="text-red-500">*</span>
                                        </label>

                                        <div className="relative">
                                            <IconMail size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#A69B8E]" />
                                            <input
                                                type="email"
                                                name="email"
                                                value={formData.email}
                                                onChange={handleInputChange}
                                                placeholder="Enter email address"
                                                required
                                                maxLength={150}
                                                autoComplete="email"
                                                className="h-10 w-full rounded-lg border border-[#EAE3DA] bg-white pl-9 pr-3 text-[11px] font-medium text-[#29251F] outline-none transition placeholder:font-normal placeholder:text-[#AAA196] focus:border-[#FF7200] focus:ring-2 focus:ring-[#FF7200]/10"
                                            />
                                        </div>
                                    </div>

                                    <div>
                                        <label className="mb-1.5 block text-[10px] font-bold text-[#4A443D]">
                                            Mobile Number
                                        </label>

                                        <div className="relative">
                                            <IconPhone size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#A69B8E]" />
                                            <input
                                                type="tel"
                                                name="mobile"
                                                value={formData.mobile}
                                                onChange={handleInputChange}
                                                placeholder="Enter mobile number"
                                                autoComplete="tel"
                                                className="h-10 w-full rounded-lg border border-[#EAE3DA] bg-white pl-9 pr-3 text-[11px] font-medium text-[#29251F] outline-none transition placeholder:font-normal placeholder:text-[#AAA196] focus:border-[#FF7200] focus:ring-2 focus:ring-[#FF7200]/10"
                                            />
                                        </div>
                                    </div>

                                    <div>
                                        <label className="mb-1.5 block text-[10px] font-bold text-[#4A443D]">
                                            Password {!editingUser && <span className="text-red-500">*</span>}
                                        </label>

                                        <div className="relative">
                                            <IconLock size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#A69B8E]" />
                                            <input
                                                type="password"
                                                name="password"
                                                value={formData.password}
                                                onChange={handleInputChange}
                                                placeholder={editingUser ? "Leave blank to keep current" : "Minimum 8 characters"}
                                                required={!editingUser}
                                                minLength={8}
                                                autoComplete="new-password"
                                                className="h-10 w-full rounded-lg border border-[#EAE3DA] bg-white pl-9 pr-3 text-[11px] font-medium text-[#29251F] outline-none transition placeholder:font-normal placeholder:text-[#AAA196] focus:border-[#FF7200] focus:ring-2 focus:ring-[#FF7200]/10"
                                            />
                                        </div>
                                    </div>

                                    <div>
                                        <label className="mb-1.5 block text-[10px] font-bold text-[#4A443D]">
                                            User Role
                                        </label>

                                        <div className="relative">
                                            <IconShieldCheck size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#A69B8E]" />
                                            <select
                                                name="role"
                                                value={formData.role}
                                                onChange={handleInputChange}
                                                className="h-10 w-full appearance-none rounded-lg border border-[#EAE3DA] bg-white pl-9 pr-3 text-[11px] font-semibold capitalize text-[#39332C] outline-none transition focus:border-[#FF7200] focus:ring-2 focus:ring-[#FF7200]/10"
                                            >
                                                <option value="user">User</option>
                                                <option value="admin">Admin</option>
                                            </select>
                                        </div>
                                    </div>

                                    <div>
                                        <label className="mb-1.5 block text-[10px] font-bold text-[#4A443D]">
                                            Account Status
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
                                </div>

                                <div className="rounded-lg border border-[#F2E4D8] bg-[#FFFAF5] px-3 py-2.5">
                                    <p className="text-[9px] leading-5 text-[#87796B]">
                                        {editingUser
                                            ? "To change the user's password, enter a new password. Leave it empty to keep the existing password."
                                            : "The new user will be created with the selected role and account status."}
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
                                        : editingUser
                                            ? "Update User"
                                            : "Create User"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
