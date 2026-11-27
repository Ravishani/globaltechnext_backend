
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import Swal from "sweetalert2";

import {
    IconActivity,
    IconAlertCircle,
    IconDeviceDesktop,
    IconDeviceMobile,
    IconEye,
    IconLink,
    IconMapPin,
    IconRefresh,
    IconTrash,
    IconWorld,
    IconTag,
    IconTargetArrow,
} from "@tabler/icons-react";

import DataTable from "../DataTable";

const API_URL = () =>
    process.env.NEXT_PUBLIC_API_URL?.replace(/\/+$/, "");

const getToken = () => {
    if (typeof document === "undefined") return null;

    const token = document.cookie
        .split("; ")
        .find((row) => row.startsWith("admin_token="))
        ?.substring("admin_token=".length);

    return token ? decodeURIComponent(token) : null;
};

const swalTheme = {
    confirmButtonColor: "#FF7200",
    cancelButtonColor: "#EAE3DA",
    buttonsStyling: true,
};

const initialAnalytics = {
    pageViews: 0,
    apiHits: 0,
    uniqueVisitors: 0,
    countriesCount: 0,
    countries: [],
    topPages: [],
    dailyVisits: [],
    recentVisitors: [],
};

const formatDateTime = (value) => {
    if (!value) return "—";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return "—";

    return date.toLocaleString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
    });
};

const getLocation = (visitor) =>
    [
        visitor.city,
        visitor.region,
        visitor.country,
    ]
        .filter(Boolean)
        .join(", ") || "Unknown";

const getActivity = (type) =>
    type === "page" ? "Page Visit" : "API Request";

const getActivityStyle = (type) =>
    type === "page"
        ? "border-green-200 bg-green-50 text-green-700"
        : "border-[#E8D8F4] bg-[#F8F0FF] text-[#7518B8]";

const getUtmValue = (visitor, field) =>
    visitor[field] ||
    visitor.lastTouch?.[field] ||
    visitor.firstTouch?.[field] ||
    "";

const getTrafficSource = (visitor) =>
    visitor.trafficSource ||
    visitor.lastTouch?.source ||
    visitor.firstTouch?.source ||
    "Direct";

const getSourceColor = (source = "") => {
    const value = String(source).toLowerCase();

    if (
        value.includes("google") ||
        value.includes("organic")
    ) {
        return "border-green-200 bg-green-50 text-green-700";
    }

    if (
        value.includes("instagram") ||
        value.includes("facebook") ||
        value.includes("linkedin") ||
        value.includes("social") ||
        value === "ig" ||
        value === "fb"
    ) {
        return "border-blue-200 bg-blue-50 text-blue-700";
    }

    if (
        value.includes("paid") ||
        value.includes("campaign")
    ) {
        return "border-orange-200 bg-orange-50 text-orange-700";
    }

    if (value.includes("referral")) {
        return "border-purple-200 bg-purple-50 text-purple-700";
    }

    return "border-[#EAE3DA] bg-[#FAF9F6] text-[#756D62]";
};

const getSourceName = (source = "") => {
    const value = String(source).toLowerCase();

    const names = {
        ig: "Instagram",
        instagram: "Instagram",
        fb: "Facebook",
        facebook: "Facebook",
        linkedin: "LinkedIn",
        google: "Google",
        direct: "Direct",
        referral: "Referral",
        social: "Social",
    };

    return names[value] ||
        String(source)
            .replace(/_/g, " ")
            .replace(/\b\w/g, (char) => char.toUpperCase());
};

const SourceBadge = ({ value }) => (
    <span
        className={`inline-flex max-w-[150px] items-center rounded-full border px-2.5 py-1 text-[9px] font-semibold ${getSourceColor(value)}`}
        title={value || "Not available"}
    >
        <span className="truncate">
            {getSourceName(value || "—")}
        </span>
    </span>
);

const UTMCell = ({ value, fallback = "—" }) => (
    <div
        className="min-w-[110px] max-w-[180px]"
        title={value || fallback}
    >
        <span className="block truncate text-[10px] font-medium text-[#554D43]">
            {value || fallback}
        </span>
    </div>
);

export default function VisitorDashboard() {
    const router = useRouter();

    const [analytics, setAnalytics] = useState(initialAnalytics);
    const [visitors, setVisitors] = useState([]);

    const [loading, setLoading] = useState(true);
    const [deleting, setDeleting] = useState(false);
    const [error, setError] = useState("");

    const [days, setDays] = useState("30");

    const request = useCallback(async (endpoint, options = {}) => {
        const apiUrl = API_URL();
        const token = getToken();

        if (!apiUrl) {
            throw new Error("API URL is not configured.");
        }

        if (!token) {
            router.replace("/admin/auth");
            throw new Error("Authentication required.");
        }

        const response = await fetch(
            `${apiUrl}/api/visitors${endpoint}`,
            {
                ...options,
                headers: {
                    Accept: "application/json",
                    ...(options.body
                        ? { "Content-Type": "application/json" }
                        : {}),
                    Authorization: `Bearer ${token}`,
                    ...options.headers,
                },
                cache: "no-store",
            }
        );

        const result = await response.json().catch(() => ({}));

        if (response.status === 401) {
            document.cookie =
                "admin_token=; path=/; max-age=0; SameSite=Lax";

            localStorage.removeItem("user");
            localStorage.removeItem("token");
            sessionStorage.removeItem("user");
            sessionStorage.removeItem("token");

            router.replace("/admin/auth");

            throw new Error(
                "Your session has expired. Please login again."
            );
        }

        if (response.status === 403) {
            throw new Error(result.message || "Access denied.");
        }

        if (!response.ok || result.success === false) {
            throw new Error(
                result.message || "Unable to complete request."
            );
        }

        return result;
    }, [router]);

    const fetchVisitors = useCallback(async () => {
        const [analyticsResult, logsResult] = await Promise.all([
            request(`/analytics?days=${days}`),
            request(`/logs?page=1&limit=100&days=${days}`),
        ]);

        const analyticsData =
            analyticsResult.data ||
            analyticsResult.analytics ||
            initialAnalytics;

        setAnalytics({
            ...initialAnalytics,
            ...analyticsData,
        });

        const logsData =
            logsResult.data ||
            logsResult.visitors ||
            logsResult.logs ||
            [];

        const records = Array.isArray(logsData)
            ? logsData
            : Array.isArray(logsData.visitors)
                ? logsData.visitors
                : [];

        setVisitors(records);
    }, [days, request]);

    const loadDashboard = useCallback(async () => {
        setLoading(true);
        setError("");

        try {
            await fetchVisitors();
        } catch (err) {
            console.error("Visitor Dashboard Error:", err);

            if (
                !err.message?.toLowerCase().includes("authentication") &&
                !err.message?.toLowerCase().includes("session")
            ) {
                setError(err.message || "Unable to load visitor data.");
            }
        } finally {
            setLoading(false);
        }
    }, [fetchVisitors]);

    useEffect(() => {
        loadDashboard();
    }, [loadDashboard]);

    const handleDelete = async (visitor) => {
        if (deleting) return;

        const confirmation = await Swal.fire({
            ...swalTheme,
            title: "Delete Visitor Record?",
            html: `Are you sure you want to delete this visitor record?<br/><small>${visitor.ip || "Unknown IP"}</small><br/><small>This action cannot be undone.</small>`,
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
            await request(`/${visitor._id || visitor.id}`, {
                method: "DELETE",
            });

            setVisitors((previous) =>
                previous.filter(
                    (item) =>
                        String(item._id || item.id) !==
                        String(visitor._id || visitor.id)
                )
            );

            toast.success("Visitor record deleted successfully.");
            await fetchVisitors();
        } catch (err) {
            console.error("Delete Visitor Error:", err);
            toast.error(err.message || "Unable to delete visitor record.");
        } finally {
            setDeleting(false);
        }
    };

    const handleBulkDelete = async (selectedVisitors) => {
        if (!selectedVisitors.length || deleting) return;

        const confirmation = await Swal.fire({
            ...swalTheme,
            title: "Delete Selected Records?",
            html: `You are about to delete <strong>${selectedVisitors.length}</strong> visitor record(s).<br/><small>This action cannot be undone.</small>`,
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
            await Promise.all(
                selectedVisitors.map((visitor) =>
                    request(`/${visitor._id || visitor.id}`, {
                        method: "DELETE",
                    })
                )
            );

            const deletedIds = new Set(
                selectedVisitors.map((item) =>
                    String(item._id || item.id)
                )
            );

            setVisitors((previous) =>
                previous.filter(
                    (item) =>
                        !deletedIds.has(String(item._id || item.id))
                )
            );

            toast.success(
                `${selectedVisitors.length} visitor record(s) deleted successfully.`
            );

            await fetchVisitors();
        } catch (err) {
            console.error("Bulk Delete Error:", err);
            toast.error(err.message || "Unable to delete visitor records.");
            await fetchVisitors();
        } finally {
            setDeleting(false);
        }
    };

    const columns = useMemo(
        () => [
            {
                accessorKey: "ip",
                header: "Visitor IP",
                cell: ({ row }) => {
                    const visitor = row.original;

                    return (
                        <div className="flex min-w-[130px] items-center gap-2.5">
                            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#FFE3CF] bg-[#FFF0E5] text-[#FF7200]">
                                <IconWorld size={16} />
                            </div>

                            <div className="min-w-0">
                                <p className="truncate text-[10px] font-semibold text-[#29251F]">
                                    {visitor.ip || "Unknown"}
                                </p>

                                <p className="mt-0.5 text-[9px] text-[#999087]">
                                    {visitor.method || "—"}
                                </p>
                            </div>
                        </div>
                    );
                },
            },
            {
                accessorKey: "url",
                header: "Page / URL",
                cell: ({ row }) => (
                    <div className="flex min-w-[180px] max-w-[260px] items-start gap-2">
                        <IconLink
                            size={14}
                            className="mt-0.5 shrink-0 text-[#A79D90]"
                        />

                        <div className="min-w-0">
                            <p
                                className="truncate text-[10px] font-medium text-[#39332C]"
                                title={row.original.url}
                            >
                                {row.original.url || "—"}
                            </p>

                            <p
                                className="mt-1 truncate text-[9px] text-[#A09689]"
                                title={row.original.referrer}
                            >
                                {row.original.referrer || "Direct visit"}
                            </p>
                        </div>
                    </div>
                ),
            },
            {
                accessorKey: "trafficSource",
                header: "Traffic Source",
                cell: ({ row }) => (
                    <div className="min-w-[110px]">
                        <SourceBadge value={getTrafficSource(row.original)} />
                    </div>
                ),
            },
            {
                accessorKey: "utmSource",
                header: "UTM Source",
                cell: ({ row }) => (
                    <UTMCell value={getUtmValue(row.original, "utmSource")} />
                ),
            },
            {
                accessorKey: "utmMedium",
                header: "UTM Medium",
                cell: ({ row }) => (
                    <UTMCell value={getUtmValue(row.original, "utmMedium")} />
                ),
            },
            {
                accessorKey: "utmCampaign",
                header: "UTM Campaign",
                cell: ({ row }) => (
                    <UTMCell value={getUtmValue(row.original, "utmCampaign")} />
                ),
            },
            {
                accessorKey: "utmTerm",
                header: "UTM Term",
                cell: ({ row }) => (
                    <UTMCell value={getUtmValue(row.original, "utmTerm")} />
                ),
            },
            {
                accessorKey: "utmContent",
                header: "UTM Content",
                cell: ({ row }) => (
                    <UTMCell value={getUtmValue(row.original, "utmContent")} />
                ),
            },
            {
                accessorKey: "country",
                header: "Location",
                cell: ({ row }) => (
                    <div className="flex min-w-[140px] items-start gap-2">
                        <IconMapPin
                            size={14}
                            className="mt-0.5 shrink-0 text-[#A79D90]"
                        />

                        <span className="text-[10px] text-[#655D53]">
                            {getLocation(row.original)}
                        </span>
                    </div>
                ),
            },
            {
                accessorKey: "deviceType",
                header: "Device",
                cell: ({ row }) => {
                    const visitor = row.original;

                    return (
                        <div className="flex min-w-[100px] items-center gap-2">
                            {String(visitor.deviceType || "").toLowerCase() === "mobile" ? (
                                <IconDeviceMobile
                                    size={15}
                                    className="text-[#A09689]"
                                />
                            ) : (
                                <IconDeviceDesktop
                                    size={15}
                                    className="text-[#A09689]"
                                />
                            )}

                            <div>
                                <p className="text-[10px] font-medium text-[#655D53]">
                                    {visitor.deviceType || "Unknown"}
                                </p>

                                <p className="mt-0.5 text-[9px] text-[#A09689]">
                                    {visitor.os || "Unknown"}
                                </p>
                            </div>
                        </div>
                    );
                },
            },
            {
                accessorKey: "browser",
                header: "Browser",
                cell: ({ row }) => (
                    <div className="min-w-[100px]">
                        <p className="text-[10px] font-medium text-[#655D53]">
                            {row.original.browser || "Unknown"}
                        </p>

                        <p className="mt-0.5 text-[9px] text-[#A09689]">
                            {row.original.browserVersion || ""}
                        </p>
                    </div>
                ),
            },
            {
                accessorKey: "eventType",
                header: "Activity",
                cell: ({ row }) => (
                    <span
                        className={`inline-flex whitespace-nowrap rounded-full border px-2.5 py-1 text-[9px] font-semibold ${getActivityStyle(row.original.eventType)}`}
                    >
                        {getActivity(row.original.eventType)}
                    </span>
                ),
            },
            {
                accessorKey: "timestamp",
                header: "Visited At",
                cell: ({ row }) => (
                    <span className="whitespace-nowrap text-[10px] text-[#756D62]">
                        {formatDateTime(
                            row.original.timestamp ||
                            row.original.createdAt
                        )}
                    </span>
                ),
            },
            {
                id: "actions",
                header: "Actions",
                enableSorting: false,
                cell: ({ row }) => (
                    <button
                        type="button"
                        onClick={() => handleDelete(row.original)}
                        disabled={deleting}
                        title="Delete visitor record"
                        aria-label="Delete visitor record"
                        className="flex h-7 w-7 items-center justify-center rounded-md border border-[#F0DFD1] bg-[#FFF9F4] text-[#81796F] transition hover:border-red-200 hover:bg-red-50 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                        <IconTrash size={14} />
                    </button>
                ),
            },
        ],
        [deleting]
    );

    const exportColumns = useMemo(
        () => [
            { header: "ID", accessor: "_id" },
            { header: "IP Address", accessor: "ip" },
            { header: "URL", accessor: "url" },
            { header: "Traffic Source", accessor: "trafficSource" },
            { header: "Source Type", accessor: "sourceType" },
            { header: "UTM Source", accessor: "utmSource" },
            { header: "UTM Medium", accessor: "utmMedium" },
            { header: "UTM Campaign", accessor: "utmCampaign" },
            { header: "UTM Term", accessor: "utmTerm" },
            { header: "UTM Content", accessor: "utmContent" },
            { header: "First Touch Source", accessor: "firstTouch.source" },
            { header: "First Touch Type", accessor: "firstTouch.sourceType" },
            { header: "Last Touch Source", accessor: "lastTouch.source" },
            { header: "Last Touch Type", accessor: "lastTouch.sourceType" },
            { header: "Method", accessor: "method" },
            { header: "Country", accessor: "country" },
            { header: "Region", accessor: "region" },
            { header: "City", accessor: "city" },
            { header: "Device", accessor: "device" },
            { header: "Device Type", accessor: "deviceType" },
            { header: "Operating System", accessor: "os" },
            { header: "Browser", accessor: "browser" },
            { header: "Browser Version", accessor: "browserVersion" },
            { header: "Referrer", accessor: "referrer" },
            { header: "Session ID", accessor: "sessionId" },
            { header: "Timestamp", accessor: "timestamp" },
        ],
        []
    );

    const pageVisits = visitors.filter(
        (item) => item.eventType === "page"
    ).length;

    const apiVisits = visitors.filter(
        (item) => item.eventType === "api"
    ).length;

    return (
        <div className="space-y-5 p-4 sm:p-5 lg:p-6">

            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#FFE3CF] bg-[#FFF0E5] text-[#FF7200]">
                        <IconActivity size={20} stroke={1.8} />
                    </div>

                    <div>
                        <h1 className="text-[18px] font-bold tracking-tight text-[#191815]">
                            Visitor Analytics
                        </h1>

                        <p className="mt-0.5 text-[10px] text-[#8A8378]">
                            Monitor website visitors, UTM tracking and visitor activity.
                        </p>
                    </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                    <select
                        value={days}
                        onChange={(event) => setDays(event.target.value)}
                        disabled={loading}
                        className="h-9 rounded-lg border border-[#E9E3DA] bg-white px-3 text-[10px] font-semibold text-[#625B51] outline-none transition focus:border-[#FF7200]"
                    >
                        <option value="7">Last 7 days</option>
                        <option value="30">Last 30 days</option>
                        <option value="90">Last 90 days</option>
                        <option value="365">Last year</option>
                    </select>

                    <button
                        type="button"
                        onClick={loadDashboard}
                        disabled={loading}
                        className="inline-flex h-9 items-center justify-center gap-2 rounded-lg border border-[#E9E3DA] bg-white px-3 text-[10px] font-semibold text-[#625B51] transition hover:border-[#FF7200]/50 hover:bg-[#FFF8F3] hover:text-[#FF7200] disabled:opacity-50"
                    >
                        <IconRefresh
                            size={15}
                            className={loading ? "animate-spin" : ""}
                        />
                        Refresh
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
                        onClick={loadDashboard}
                        className="text-[10px] font-bold text-red-600 hover:underline"
                    >
                        Retry
                    </button>
                </div>
            )}

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
                {[
                    {
                        title: "Total Page Views",
                        value: analytics.pageViews,
                        subtitle: "Website page visits",
                        icon: <IconEye size={18} />,
                        color: "bg-[#FFF0E5] text-[#FF7200]",
                    },
                    {
                        title: "Unique Visitors",
                        value: analytics.uniqueVisitors,
                        subtitle: "Unique browser sessions",
                        icon: <IconWorld size={18} />,
                        color: "bg-blue-50 text-blue-600",
                    },
                    {
                        title: "API Requests",
                        value: analytics.apiHits,
                        subtitle: "Historical API activity",
                        icon: <IconActivity size={18} />,
                        color: "bg-purple-50 text-purple-700",
                    },
                    {
                        title: "Countries",
                        value: analytics.countriesCount,
                        subtitle: "Detected visitor countries",
                        icon: <IconTag size={18} />,
                        color: "bg-green-50 text-green-700",
                    },
                ].map((item) => (
                    <div
                        key={item.title}
                        className="rounded-xl border border-[#EAE5DD] bg-white p-3.5 shadow-[0_2px_10px_rgba(35,27,15,0.025)]"
                    >
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-[10px] font-medium text-[#8E857A]">
                                    {item.title}
                                </p>

                                <p className="mt-1 text-[21px] font-bold tracking-tight text-[#28231D]">
                                    {loading
                                        ? "—"
                                        : Number(item.value || 0).toLocaleString("en-IN")}
                                </p>
                            </div>

                            <div className={`flex h-9 w-9 items-center justify-center rounded-lg ${item.color}`}>
                                {item.icon}
                            </div>
                        </div>

                        <p className="mt-2 text-[9px] text-[#A39A8F]">
                            {item.subtitle}
                        </p>
                    </div>
                ))}
            </div>

            <DataTable
                title="All Visitor Records"
                description="View visitor details, traffic source, UTM parameters, device and location."
                columns={columns}
                data={visitors}
                loading={loading}
                filterKey="eventType"
                filterOptions={[
                    { label: "Page Visits", value: "page" },
                ]}
                searchPlaceholder="Search IP, URL, UTM source, medium, campaign..."
                exportFileName="globaltechnext-visitor-logs"
                exportColumns={exportColumns}
                defaultPageSize={10}
                pageSizeOptions={[5, 10, 25, 50, 100]}
                onBulkDelete={handleBulkDelete}
                onRefresh={loadDashboard}
                emptyMessage="No visitor records found."
            />

            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#EAE5DD] bg-white px-4 py-3">
                <div className="flex items-center gap-2 text-[#8E857A]">
                    <IconActivity size={15} />

                    <span className="text-[9px]">
                        Visitor tracking statistics for the selected period.
                    </span>
                </div>

                <div className="flex flex-wrap items-center gap-3 text-[9px]">
                    <span className="font-semibold text-green-700">
                        {pageVisits.toLocaleString("en-IN")} Page Visits
                    </span>

                    <span className="font-semibold text-[#7518B8]">
                        {apiVisits.toLocaleString("en-IN")} Historical API Records
                    </span>

                    <span className="text-[#8E857A]">
                        {visitors.length} Loaded Records
                    </span>
                </div>
            </div>
        </div>
    );
}
