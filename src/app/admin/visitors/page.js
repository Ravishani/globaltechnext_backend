
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import Swal from "sweetalert2";

import {
    IconActivity,
    IconAlertCircle,
    IconChartBar,
    IconClock,
    IconDeviceDesktop,
    IconDeviceMobile,
    IconEye,
    IconGlobe,
    IconLink,
    IconMapPin,
    IconRefresh,
    IconTrash,
    IconWorld,
    IconTargetArrow,
    IconBrandGoogle,
    IconUsers,
    IconTrendingUp,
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
    trafficSources: [],
    sourceTypes: [],
    campaigns: [],
    firstTouchSources: [],
    lastTouchSources: [],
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

const numberFormat = (value) =>
    Number(value || 0).toLocaleString("en-IN");

const getSourceColor = (source = "") => {
    const value = String(source).toLowerCase();

    if (value.includes("google") || value.includes("organic")) {
        return {
            bg: "bg-green-50",
            text: "text-green-700",
            bar: "bg-green-500",
        };
    }

    if (value.includes("social") || value.includes("facebook") || value.includes("instagram")) {
        return {
            bg: "bg-blue-50",
            text: "text-blue-700",
            bar: "bg-blue-500",
        };
    }

    if (value.includes("referral")) {
        return {
            bg: "bg-purple-50",
            text: "text-purple-700",
            bar: "bg-purple-500",
        };
    }

    if (value.includes("paid") || value.includes("campaign")) {
        return {
            bg: "bg-orange-50",
            text: "text-orange-700",
            bar: "bg-orange-500",
        };
    }

    return {
        bg: "bg-[#F5F2ED]",
        text: "text-[#756D62]",
        bar: "bg-[#A09689]",
    };
};

const getSourceName = (source) => {
    if (!source) return "Direct";

    return String(source)
        .replace(/_/g, " ")
        .replace(/\b\w/g, (char) => char.toUpperCase());
};

const getTrafficSource = (visitor) =>
    visitor.trafficSource ||
    visitor.lastTouch?.source ||
    visitor.source ||
    "Direct";

const getSourceType = (visitor) =>
    visitor.sourceType ||
    visitor.lastTouch?.sourceType ||
    "Direct";

const getCampaign = (visitor) =>
    visitor.utmCampaign ||
    visitor.lastTouch?.utmCampaign ||
    "—";

const getArray = (value) => {
    if (Array.isArray(value)) return value;

    if (Array.isArray(value?.data)) return value.data;

    if (Array.isArray(value?.results)) return value.results;

    return [];
};

function AnalyticsBar({ items = [], labelKey = "source", emptyText = "No data available." }) {
    const maxValue = Math.max(
        1,
        ...items.map((item) => Number(item.visits || item.count || 0))
    );

    if (!items.length) {
        return (
            <div className="flex min-h-[120px] items-center justify-center rounded-lg border border-dashed border-[#EAE5DD] bg-[#FCFBF9] px-4">
                <p className="text-[10px] text-[#A09689]">
                    {emptyText}
                </p>
            </div>
        );
    }

    return (
        <div className="space-y-4">
            {items.map((item, index) => {
                const name = item[labelKey] || item.name || item._id || "Unknown";
                const visits = Number(item.visits || item.count || 0);
                const percentage = (visits / maxValue) * 100;
                const color = getSourceColor(name);

                return (
                    <div key={`${name}-${index}`}>
                        <div className="mb-1.5 flex items-center justify-between gap-3">
                            <div className="flex min-w-0 items-center gap-2">
                                <span className={`h-2 w-2 shrink-0 rounded-full ${color.bar}`} />

                                <span className="truncate text-[10px] font-semibold text-[#4E473F]">
                                    {getSourceName(name)}
                                </span>
                            </div>

                            <span className="shrink-0 text-[10px] font-bold tabular-nums text-[#39332C]">
                                {numberFormat(visits)}
                            </span>
                        </div>

                        <div className="h-2 overflow-hidden rounded-full bg-[#F1EEE9]">
                            <div
                                className={`h-full rounded-full transition-all duration-500 ${color.bar}`}
                                style={{ width: `${Math.max(2, percentage)}%` }}
                            />
                        </div>

                        {item.uniqueSessions !== undefined && (
                            <p className="mt-1 text-right text-[9px] text-[#A09689]">
                                {numberFormat(item.uniqueSessions)} unique sessions
                            </p>
                        )}
                    </div>
                );
            })}
        </div>
    );
}

function SourceBadge({ source }) {
    const color = getSourceColor(source);

    return (
        <span className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-[9px] font-semibold ${color.bg} ${color.text}`}>
            {getSourceName(source)}
        </span>
    );
}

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

        setVisitors(
            getArray(logsData?.visitors || logsData)
        );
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
                    <div className="min-w-[115px] space-y-1">
                        <SourceBadge source={getTrafficSource(row.original)} />

                        <p className="text-[9px] text-[#A09689]">
                            {getSourceType(row.original)}
                        </p>
                    </div>
                ),
            },
            {
                accessorKey: "utmCampaign",
                header: "Campaign",
                cell: ({ row }) => {
                    const campaign = getCampaign(row.original);

                    return (
                        <div className="min-w-[120px] max-w-[180px]">
                            <p
                                className="truncate text-[10px] font-medium text-[#4E473F]"
                                title={campaign}
                            >
                                {campaign}
                            </p>

                            <p className="mt-1 truncate text-[9px] text-[#A09689]">
                                {row.original.utmMedium ||
                                    row.original.lastTouch?.utmMedium ||
                                    "No medium"}
                            </p>
                        </div>
                    );
                },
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
            { header: "First Touch", accessor: "firstTouch.source" },
            { header: "Last Touch", accessor: "lastTouch.source" },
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

    const trafficSources = getArray(analytics.trafficSources);
    const sourceTypes = getArray(analytics.sourceTypes);
    const campaigns = getArray(analytics.campaigns);
    const firstTouchSources = getArray(analytics.firstTouchSources);
    const lastTouchSources = getArray(analytics.lastTouchSources);

    const totalSourceVisits = trafficSources.reduce(
        (total, item) => total + Number(item.visits || 0),
        0
    );

    const pageVisits = visitors.filter(
        (item) => item.eventType === "page"
    ).length;

    const apiVisits = visitors.filter(
        (item) => item.eventType === "api"
    ).length;

    return (
        <div className="space-y-5 p-4 sm:p-5 lg:p-6">

            {/* Header */}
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
                            Monitor visitors, traffic sources, campaigns and website activity.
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

            {/* Error */}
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

            {/* Statistics */}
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
                        title: "Traffic Sources",
                        value: trafficSources.length,
                        subtitle: "Detected source categories",
                        icon: <IconTargetArrow size={18} />,
                        color: "bg-purple-50 text-purple-700",
                    },
                    {
                        title: "Countries",
                        value: analytics.countriesCount,
                        subtitle: "Detected visitor countries",
                        icon: <IconGlobe size={18} />,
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
                                        : numberFormat(item.value)}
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

            {/* Traffic Sources */}
            <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">

                <div className="rounded-xl border border-[#EAE5DD] bg-white p-4 sm:p-5">
                    <div className="mb-5 flex items-center justify-between gap-3">
                        <div className="flex items-center gap-2.5">
                            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#FFF0E5] text-[#FF7200]">
                                <IconChartBar size={18} />
                            </div>

                            <div>
                                <h2 className="text-[12px] font-bold text-[#29251F]">
                                    Traffic Sources
                                </h2>

                                <p className="mt-0.5 text-[9px] text-[#A09689]">
                                    Where your website visitors come from
                                </p>
                            </div>
                        </div>

                        <span className="rounded-full bg-[#FFF8F3] px-2.5 py-1 text-[9px] font-bold text-[#FF7200]">
                            {numberFormat(totalSourceVisits)} Visits
                        </span>
                    </div>

                    {loading ? (
                        <div className="h-[150px] animate-pulse rounded-lg bg-[#F5F2ED]" />
                    ) : (
                        <AnalyticsBar
                            items={trafficSources}
                            labelKey="source"
                            emptyText="No traffic source data available yet."
                        />
                    )}
                </div>

                <div className="rounded-xl border border-[#EAE5DD] bg-white p-4 sm:p-5">
                    <div className="mb-5 flex items-center gap-2.5">
                        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                            <IconTrendingUp size={18} />
                        </div>

                        <div>
                            <h2 className="text-[12px] font-bold text-[#29251F]">
                                Source Types
                            </h2>

                            <p className="mt-0.5 text-[9px] text-[#A09689]">
                                Organic, paid, social and other channels
                            </p>
                        </div>
                    </div>

                    {loading ? (
                        <div className="h-[150px] animate-pulse rounded-lg bg-[#F5F2ED]" />
                    ) : (
                        <AnalyticsBar
                            items={sourceTypes}
                            labelKey="sourceType"
                            emptyText="No source type data available yet."
                        />
                    )}
                </div>
            </div>

            {/* First Touch and Last Touch */}
            <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">

                <div className="rounded-xl border border-[#EAE5DD] bg-white p-4 sm:p-5">
                    <div className="mb-5 flex items-center gap-2.5">
                        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-green-50 text-green-700">
                            <IconUsers size={18} />
                        </div>

                        <div>
                            <h2 className="text-[12px] font-bold text-[#29251F]">
                                First Touch Attribution
                            </h2>

                            <p className="mt-0.5 text-[9px] text-[#A09689]">
                                Original source through which visitors arrived
                            </p>
                        </div>
                    </div>

                    {loading ? (
                        <div className="h-[130px] animate-pulse rounded-lg bg-[#F5F2ED]" />
                    ) : (
                        <AnalyticsBar
                            items={firstTouchSources}
                            labelKey="source"
                            emptyText="No first touch attribution data available."
                        />
                    )}
                </div>

                <div className="rounded-xl border border-[#EAE5DD] bg-white p-4 sm:p-5">
                    <div className="mb-5 flex items-center gap-2.5">
                        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-purple-50 text-purple-700">
                            <IconTargetArrow size={18} />
                        </div>

                        <div>
                            <h2 className="text-[12px] font-bold text-[#29251F]">
                                Last Touch Attribution
                            </h2>

                            <p className="mt-0.5 text-[9px] text-[#A09689]">
                                Most recent attributed source
                            </p>
                        </div>
                    </div>

                    {loading ? (
                        <div className="h-[130px] animate-pulse rounded-lg bg-[#F5F2ED]" />
                    ) : (
                        <AnalyticsBar
                            items={lastTouchSources}
                            labelKey="source"
                            emptyText="No last touch attribution data available."
                        />
                    )}
                </div>
            </div>

            {/* UTM Campaigns */}
            <div className="overflow-hidden rounded-xl border border-[#EAE5DD] bg-white">
                <div className="flex flex-col justify-between gap-2 border-b border-[#F0ECE6] px-4 py-4 sm:flex-row sm:items-center sm:px-5">
                    <div className="flex items-center gap-2.5">
                        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#FFF0E5] text-[#FF7200]">
                            <IconTargetArrow size={18} />
                        </div>

                        <div>
                            <h2 className="text-[12px] font-bold text-[#29251F]">
                                UTM Campaign Performance
                            </h2>

                            <p className="mt-0.5 text-[9px] text-[#A09689]">
                                Track your marketing campaigns and their visits
                            </p>
                        </div>
                    </div>

                    <span className="text-[9px] font-semibold text-[#8E857A]">
                        {campaigns.length} Campaigns
                    </span>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full min-w-[650px] text-left">
                        <thead>
                            <tr className="border-b border-[#F0ECE6] bg-[#FCFBF9]">
                                {["Campaign", "Source", "Medium", "Visits", "Unique Sessions"].map((heading) => (
                                    <th
                                        key={heading}
                                        className="px-4 py-3 text-[9px] font-bold uppercase tracking-wide text-[#958B7F]"
                                    >
                                        {heading}
                                    </th>
                                ))}
                            </tr>
                        </thead>

                        <tbody>
                            {loading ? (
                                <tr>
                                    <td colSpan={5} className="px-4 py-8 text-center text-[10px] text-[#A09689]">
                                        Loading campaigns...
                                    </td>
                                </tr>
                            ) : campaigns.length ? (
                                campaigns.map((campaign, index) => (
                                    <tr
                                        key={`${campaign.campaign || campaign._id || index}`}
                                        className="border-b border-[#F4F1EC] last:border-0 hover:bg-[#FCFBF9]"
                                    >
                                        <td className="px-4 py-3">
                                            <p className="text-[10px] font-semibold text-[#39332C]">
                                                {campaign.campaign || campaign.utmCampaign || "Unnamed Campaign"}
                                            </p>
                                        </td>

                                        <td className="px-4 py-3">
                                            <SourceBadge source={campaign.source || "Unknown"} />
                                        </td>

                                        <td className="px-4 py-3">
                                            <span className="text-[10px] text-[#756D62]">
                                                {campaign.medium || "—"}
                                            </span>
                                        </td>

                                        <td className="px-4 py-3">
                                            <span className="text-[10px] font-bold tabular-nums text-[#39332C]">
                                                {numberFormat(campaign.visits)}
                                            </span>
                                        </td>

                                        <td className="px-4 py-3">
                                            <span className="text-[10px] text-[#756D62]">
                                                {numberFormat(campaign.uniqueSessions)}
                                            </span>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan={5} className="px-4 py-9 text-center">
                                        <IconTargetArrow size={22} className="mx-auto mb-2 text-[#C1B8AD]" />

                                        <p className="text-[10px] font-semibold text-[#756D62]">
                                            No UTM campaigns found
                                        </p>

                                        <p className="mt-1 text-[9px] text-[#A09689]">
                                            Campaign data will appear when visitors arrive using UTM links.
                                        </p>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Popular Pages */}
            <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">

                <div className="rounded-xl border border-[#EAE5DD] bg-white p-4 sm:p-5">
                    <div className="mb-4 flex items-center gap-2.5">
                        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                            <IconEye size={18} />
                        </div>

                        <div>
                            <h2 className="text-[12px] font-bold text-[#29251F]">
                                Popular Pages
                            </h2>

                            <p className="mt-0.5 text-[9px] text-[#A09689]">
                                Most visited website pages
                            </p>
                        </div>
                    </div>

                    {analytics.topPages?.length ? (
                        <div className="space-y-3">
                            {analytics.topPages.slice(0, 7).map((page, index) => (
                                <div key={`${page.url}-${index}`} className="flex items-center justify-between gap-3">
                                    <div className="flex min-w-0 items-center gap-2">
                                        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-[#F5F2ED] text-[9px] font-bold text-[#756D62]">
                                            {index + 1}
                                        </span>

                                        <span className="truncate text-[10px] text-[#4E473F]" title={page.url}>
                                            {page.url || "Unknown"}
                                        </span>
                                    </div>

                                    <span className="shrink-0 text-[10px] font-bold text-[#39332C]">
                                        {numberFormat(page.visits)}
                                    </span>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <p className="py-8 text-center text-[10px] text-[#A09689]">
                            No popular pages available.
                        </p>
                    )}
                </div>

                <div className="rounded-xl border border-[#EAE5DD] bg-white p-4 sm:p-5">
                    <div className="mb-4 flex items-center gap-2.5">
                        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-green-50 text-green-700">
                            <IconClock size={18} />
                        </div>

                        <div>
                            <h2 className="text-[12px] font-bold text-[#29251F]">
                                Recent Activity
                            </h2>

                            <p className="mt-0.5 text-[9px] text-[#A09689]">
                                Latest website visitor activity
                            </p>
                        </div>
                    </div>

                    {analytics.recentVisitors?.length ? (
                        <div className="space-y-3">
                            {analytics.recentVisitors.slice(0, 6).map((visitor, index) => (
                                <div key={visitor._id || index} className="flex items-center justify-between gap-3 border-b border-[#F4F1EC] pb-2.5 last:border-0 last:pb-0">
                                    <div className="flex min-w-0 items-center gap-2">
                                        <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#FFF0E5] text-[#FF7200]">
                                            <IconWorld size={14} />
                                        </div>

                                        <div className="min-w-0">
                                            <p className="truncate text-[10px] font-semibold text-[#4E473F]">
                                                {visitor.ip || "Unknown IP"}
                                            </p>

                                            <p className="truncate text-[9px] text-[#A09689]">
                                                {visitor.url || "Unknown page"}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="shrink-0 text-right">
                                        <SourceBadge source={getTrafficSource(visitor)} />

                                        <p className="mt-1 text-[8px] text-[#A09689]">
                                            {formatDateTime(visitor.timestamp || visitor.createdAt)}
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <p className="py-8 text-center text-[10px] text-[#A09689]">
                            No recent activity available.
                        </p>
                    )}
                </div>
            </div>

            {/* Visitor Table */}
            <DataTable
                title="All Visitor Records"
                description="View visitor IP, traffic source, campaign, location, device and browser details."
                columns={columns}
                data={visitors}
                loading={loading}
                filterKey="eventType"
                filterOptions={[
                    { label: "Page Visits", value: "page" },
                ]}
                searchPlaceholder="Search IP, URL, source, campaign, country..."
                exportFileName="globaltechnext-visitor-logs"
                exportColumns={exportColumns}
                defaultPageSize={10}
                pageSizeOptions={[5, 10, 25, 50, 100]}
                onBulkDelete={handleBulkDelete}
                onRefresh={loadDashboard}
                emptyMessage="No visitor records found."
            />

            {/* Footer */}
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
