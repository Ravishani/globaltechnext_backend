
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

import {
    IconEye,
    IconUsers,
    IconWorld,
    IconLink,
    IconRefresh,
    IconTrendingUp,
    IconChartLine,
    IconWorldSearch,
    IconActivity,
} from "@tabler/icons-react";

import {
    CartesianGrid,
    Line,
    LineChart,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from "recharts";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

const COLORS = {
    orange: "#FF7200",
    navy: "#31527B",
    teal: "#159B87",
};

function getToken() {
    if (typeof document === "undefined") return "";

    const match = document.cookie.match(
        /(?:^|;\s*)admin_token=([^;]*)/
    );

    return match ? decodeURIComponent(match[1]) : "";
}

function getLocalDate(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

function formatNumber(value) {
    return Number(value || 0).toLocaleString("en-IN");
}

/* =========================
   STAT CARD
========================= */


function StatCard({
    title,
    value,
    icon: Icon,
    color,
    accent,
    loading,
    subtitle,
}) {
    return (
        <div className="group relative min-w-0 overflow-hidden rounded-lg border border-[#ECE8E2] bg-white px-2.5 py-2.5 transition-all duration-200 hover:border-orange-200 hover:shadow-sm sm:px-3 sm:py-3">
            <div className="flex items-center gap-2.5">
                <div
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${color}`}
                >
                    <Icon size={17} stroke={1.8} />
                </div>

                <div className="min-w-0 flex-1">
                    <p className="truncate text-[9px] font-semibold text-[#898176]">
                        {title}
                    </p>

                    <h3 className="mt-1 truncate text-[19px] font-extrabold leading-none tracking-tight text-[#24211D] sm:text-[21px]">
                        {loading ? (
                            <span className="inline-block h-5 w-12 animate-pulse rounded bg-[#F0EDE8]" />
                        ) : (
                            formatNumber(value)
                        )}
                    </h3>
                </div>

                <div
                    className="hidden h-5 w-5 shrink-0 items-center justify-center rounded-full sm:flex"
                    style={{
                        backgroundColor: `${accent}12`,
                        color: accent,
                    }}
                >
                    <IconTrendingUp size={11} />
                </div>
            </div>
        </div>
    );
}


/* =========================
   TRAFFIC CHART
========================= */

function TrafficChart({ data, loading, days }) {
    const chart = useMemo(() => {
        const dateMap = new Map();

        (Array.isArray(data) ? data : []).forEach((item) => {
            const date = String(
                item._id || item.date || item.day || ""
            ).slice(0, 10);

            if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return;

            dateMap.set(date, item);
        });

        const result = [];
        const today = new Date();
        const totalDays = Number(days) || 7;

        for (let i = totalDays - 1; i >= 0; i--) {
            const current = new Date(
                today.getFullYear(),
                today.getMonth(),
                today.getDate() - i
            );

            const date = getLocalDate(current);
            const item = dateMap.get(date);

            result.push({
                date,
                label: current.toLocaleDateString("en-IN", {
                    day: "2-digit",
                    month: "short",
                }),
                pageViews: Number(item?.pageViews ?? item?.visits ?? 0),
                uniqueVisitors: Number(item?.uniqueVisitors || 0),
                utmVisits: Number(item?.utmVisits || 0),
            });
        }

        return result;
    }, [data, days]);

    const maxValue = Math.max(
        5,
        ...chart.map((item) =>
            Math.max(
                item.pageViews,
                item.uniqueVisitors,
                item.utmVisits
            )
        )
    );

    const totals = [
        {
            label: "Page Views",
            value: chart.reduce((sum, item) => sum + item.pageViews, 0),
            color: "text-[#FF7200]",
        },
        {
            label: "Visitors",
            value: chart.reduce((sum, item) => sum + item.uniqueVisitors, 0),
            color: "text-[#31527B]",
        },
        {
            label: "UTM Visits",
            value: chart.reduce((sum, item) => sum + item.utmVisits, 0),
            color: "text-[#159B87]",
        },
    ];

    const TooltipContent = ({ active, payload }) => {
        if (!active || !payload?.length) return null;

        const item = payload[0].payload;

        return (
            <div className="min-w-[155px] rounded-lg border border-[#EAE5DE] bg-white p-3 shadow-xl">
                <p className="mb-2 text-[10px] font-bold text-[#948D83]">
                    {item.label}
                </p>

                {[
                    {
                        label: "Page Views",
                        value: item.pageViews,
                        color: COLORS.orange,
                    },
                    {
                        label: "Unique Visitors",
                        value: item.uniqueVisitors,
                        color: COLORS.navy,
                    },
                    {
                        label: "UTM Visits",
                        value: item.utmVisits,
                        color: COLORS.teal,
                    },
                ].map((entry) => (
                    <div
                        key={entry.label}
                        className="mb-2 flex items-center justify-between gap-3 last:mb-0"
                    >
                        <div className="flex items-center gap-1.5">
                            <span
                                className="h-2 w-2 rounded-full"
                                style={{ backgroundColor: entry.color }}
                            />
                            <span className="text-[9px] text-[#777066]">
                                {entry.label}
                            </span>
                        </div>

                        <span className="text-[10px] font-bold text-[#191815]">
                            {formatNumber(entry.value)}
                        </span>
                    </div>
                ))}
            </div>
        );
    };

    return (
        <div className="h-full overflow-hidden rounded-xl border border-[#ECE8E2] bg-white">
            <div className="flex items-center justify-between gap-2 border-b border-[#F0ECE6] px-3 py-3 sm:px-4">
                <div className="flex items-center gap-2.5">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-orange-50 text-[#FF7200]">
                        <IconChartLine size={18} />
                    </div>

                    <div>
                        <h3 className="text-[11px] font-extrabold text-[#201E1A]">
                            Traffic Analytics
                        </h3>
                        <p className="mt-0.5 text-[8px] text-[#999187]">
                            Daily visitor performance
                        </p>
                    </div>
                </div>

                <span className="rounded-md bg-[#FCF5EF] px-2 py-1 text-[8px] font-bold text-[#FF7200]">
                    {days} Days
                </span>
            </div>

            <div className="p-3 pt-4 sm:p-4">
                {loading ? (
                    <div className="h-[220px] animate-pulse rounded-lg bg-[#F8F6F3]" />
                ) : (
                    <div className="h-[220px] w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <LineChart
                                data={chart}
                                margin={{
                                    top: 8,
                                    right: 5,
                                    left: -25,
                                    bottom: 0,
                                }}
                            >
                                <CartesianGrid
                                    stroke="#F0ECE6"
                                    strokeDasharray="3 6"
                                    vertical={false}
                                />

                                <XAxis
                                    dataKey="label"
                                    axisLine={false}
                                    tickLine={false}
                                    tick={{
                                        fill: "#8F887F",
                                        fontSize: 9,
                                    }}
                                    tickMargin={9}
                                    minTickGap={20}
                                />

                                <YAxis
                                    axisLine={false}
                                    tickLine={false}
                                    allowDecimals={false}
                                    domain={[0, Math.ceil(maxValue * 1.2)]}
                                    tick={{
                                        fill: "#8F887F",
                                        fontSize: 9,
                                    }}
                                    width={38}
                                />

                                <Tooltip content={<TooltipContent />} />

                                <Line
                                    type="monotone"
                                    dataKey="pageViews"
                                    stroke={COLORS.orange}
                                    strokeWidth={2.5}
                                    dot={false}
                                    activeDot={{ r: 4 }}
                                    animationDuration={1000}
                                />

                                <Line
                                    type="monotone"
                                    dataKey="uniqueVisitors"
                                    stroke={COLORS.navy}
                                    strokeWidth={2.3}
                                    dot={false}
                                    activeDot={{ r: 4 }}
                                    animationDuration={1200}
                                />

                                <Line
                                    type="monotone"
                                    dataKey="utmVisits"
                                    stroke={COLORS.teal}
                                    strokeWidth={2.3}
                                    dot={false}
                                    activeDot={{ r: 4 }}
                                    animationDuration={1400}
                                />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>
                )}

                <div className="mt-3 flex flex-wrap justify-center gap-x-4 gap-y-2 border-t border-[#F0ECE6] pt-3">
                    {[
                        { label: "Page Views", color: COLORS.orange },
                        { label: "Visitors", color: COLORS.navy },
                        { label: "UTM Visits", color: COLORS.teal },
                    ].map((item) => (
                        <div
                            key={item.label}
                            className="flex items-center gap-1.5"
                        >
                            <span
                                className="h-[3px] w-4 rounded-full"
                                style={{ backgroundColor: item.color }}
                            />
                            <span className="text-[8px] font-semibold text-[#777066]">
                                {item.label}
                            </span>
                        </div>
                    ))}
                </div>
            </div>

            <div className="grid grid-cols-3 border-t border-[#F0ECE6] bg-[#FCFBF9]">
                {totals.map((item, index) => (
                    <div
                        key={item.label}
                        className={`px-2 py-2.5 text-center ${
                            index !== 2 ? "border-r border-[#F0ECE6]" : ""
                        }`}
                    >
                        <p className="text-[8px] text-[#999187]">
                            {item.label}
                        </p>
                        <p className={`mt-1 text-[13px] font-extrabold ${item.color}`}>
                            {formatNumber(item.value)}
                        </p>
                    </div>
                ))}
            </div>
        </div>
    );
}

/* =========================
   TRAFFIC SOURCES
========================= */

function TrafficSources({ data, loading }) {
    const sources = useMemo(() => {
        return [...(Array.isArray(data) ? data : [])].sort(
            (a, b) => Number(b.visits || 0) - Number(a.visits || 0)
        );
    }, [data]);

    const totalVisits = sources.reduce(
        (sum, item) => sum + Number(item.visits || 0),
        0
    );

    const totalUniqueVisitors = sources.reduce(
        (sum, item) => sum + Number(item.uniqueVisitors || 0),
        0
    );

    const sourceColors = [
        "#FF7200",
        "#31527B",
        "#159B87",
        "#8B5CF6",
        "#D69A37",
        "#D46A83",
        "#64748B",
    ];

    const getSourceName = (item) => {
        const name = item.source || item._id || "Unknown";
        return name === "(direct)" ? "Direct" : name;
    };

    return (
        <div className="h-full overflow-hidden rounded-xl border border-[#ECE8E2] bg-white">
            <div className="flex items-center justify-between gap-2 border-b border-[#F0ECE6] px-3 py-3 sm:px-4">
                <div className="flex items-center gap-2.5">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-[#31527B]">
                        <IconWorldSearch size={18} />
                    </div>

                    <div>
                        <h3 className="text-[11px] font-extrabold text-[#201E1A]">
                            Traffic Sources
                        </h3>
                        <p className="mt-0.5 text-[8px] text-[#999187]">
                            Visitor acquisition channels
                        </p>
                    </div>
                </div>

                <span className="rounded-md bg-orange-50 px-2 py-1 text-[9px] font-bold text-[#FF7200]">
                    {loading ? "—" : formatNumber(totalVisits)} Visits
                </span>
            </div>

            <div className="grid grid-cols-2 gap-2.5 border-b border-[#F0ECE6] p-3 sm:p-4">
                <div className="rounded-lg bg-[#FCF8F3] p-2.5">
                    <div className="flex items-center gap-1.5">
                        <IconEye size={14} className="text-[#FF7200]" />
                        <span className="text-[8px] font-semibold text-[#91887D]">
                            Total Visits
                        </span>
                    </div>

                    <p className="mt-1.5 text-[17px] font-extrabold text-[#201E1A]">
                        {loading ? "—" : formatNumber(totalVisits)}
                    </p>
                </div>

                <div className="rounded-lg bg-[#F4F7FB] p-2.5">
                    <div className="flex items-center gap-1.5">
                        <IconUsers size={14} className="text-[#31527B]" />
                        <span className="text-[8px] font-semibold text-[#8290A2]">
                            Unique Visitors
                        </span>
                    </div>

                    <p className="mt-1.5 text-[17px] font-extrabold text-[#201E1A]">
                        {loading ? "—" : formatNumber(totalUniqueVisitors)}
                    </p>
                </div>
            </div>

            <div className="p-3 sm:p-4">
                <div className="mb-4 flex items-center justify-between">
                    <div>
                        <h4 className="text-[10px] font-extrabold text-[#39352F]">
                            Source Breakdown
                        </h4>
                        <p className="mt-0.5 text-[8px] text-[#A49D93]">
                            Traffic distribution by channel
                        </p>
                    </div>

                    <span className="rounded-md bg-[#F7F5F1] px-2 py-1 text-[8px] font-bold text-[#81796E]">
                        {sources.length} Sources
                    </span>
                </div>

                {loading ? (
                    <div className="space-y-4">
                        {[1, 2, 3, 4].map((item) => (
                            <div key={item} className="animate-pulse">
                                <div className="mb-2 flex justify-between">
                                    <div className="h-3 w-20 rounded bg-[#F0EDE8]" />
                                    <div className="h-3 w-10 rounded bg-[#F0EDE8]" />
                                </div>
                                <div className="h-1.5 rounded-full bg-[#F0EDE8]" />
                            </div>
                        ))}
                    </div>
                ) : sources.length === 0 ? (
                    <div className="flex min-h-[190px] flex-col items-center justify-center text-center">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F7F5F1] text-[#A49D93]">
                            <IconWorldSearch size={22} />
                        </div>

                        <p className="mt-2 text-[10px] font-bold text-[#39352F]">
                            No traffic sources yet
                        </p>

                        <p className="mt-1 text-[8px] text-[#999187]">
                            Sources will appear when visitor activity is recorded.
                        </p>
                    </div>
                ) : (
                    <div className="space-y-4">
                        {sources.slice(0, 7).map((item, index) => {
                            const visits = Number(item.visits || 0);

                            const percentage = totalVisits
                                ? (visits / totalVisits) * 100
                                : 0;

                            const color =
                                sourceColors[index % sourceColors.length];

                            return (
                                <div key={`${getSourceName(item)}-${index}`}>
                                    <div className="mb-1.5 flex items-center justify-between gap-2">
                                        <div className="flex min-w-0 items-center gap-2">
                                            <span
                                                className="h-2 w-2 shrink-0 rounded-full"
                                                style={{
                                                    backgroundColor: color,
                                                }}
                                            />

                                            <div className="min-w-0">
                                                <p className="truncate text-[9px] font-bold text-[#39352F]">
                                                    {getSourceName(item)}
                                                </p>
                                                <p className="text-[8px] text-[#A49D93]">
                                                    {formatNumber(item.uniqueVisitors || 0)} unique
                                                </p>
                                            </div>
                                        </div>

                                        <div className="shrink-0 text-right">
                                            <span className="text-[10px] font-extrabold text-[#201E1A]">
                                                {formatNumber(visits)}
                                            </span>
                                            <span
                                                className="ml-2 text-[8px] font-bold"
                                                style={{ color }}
                                            >
                                                {percentage.toFixed(1)}%
                                            </span>
                                        </div>
                                    </div>

                                    <div className="h-1.5 overflow-hidden rounded-full bg-[#F1EFEA]">
                                        <div
                                            className="h-full rounded-full transition-all duration-700"
                                            style={{
                                                width: `${percentage}%`,
                                                backgroundColor: color,
                                            }}
                                        />
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>

            <div className="flex items-center gap-2 border-t border-[#F0ECE6] bg-[#FCFBF9] px-3 py-2.5 sm:px-4">
                <IconActivity size={13} className="text-[#FF7200]" />
                <p className="text-[8px] font-medium text-[#898176]">
                    Traffic distribution for selected period
                </p>
            </div>
        </div>
    );
}

/* =========================
   MAIN COMPONENT
========================= */

export default function VisitorAnalytics() {
    const [data, setData] = useState(null);
    const [days, setDays] = useState("7");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const fetchAnalytics = useCallback(async () => {
        try {
            setLoading(true);
            setError("");

            const token = getToken();

            const response = await fetch(
                `${API_URL}/api/visitors/analytics?days=${days}`,
                {
                    method: "GET",
                    headers: {
                        Accept: "application/json",
                        ...(token
                            ? { Authorization: `Bearer ${token}` }
                            : {}),
                    },
                    credentials: "include",
                    cache: "no-store",
                }
            );

            const result = await response.json();

            if (!response.ok) {
                throw new Error(
                    result.message || "Unable to load visitor analytics."
                );
            }

            setData(result.data || result);
        } catch (err) {
            setError(err.message || "Something went wrong.");
            setData(null);
        } finally {
            setLoading(false);
        }
    }, [days]);

    useEffect(() => {
        fetchAnalytics();
    }, [fetchAnalytics]);

    const stats = [
        {
            title: "Page Views",
            value: data?.pageViews,
            icon: IconEye,
            color: "bg-orange-50 text-[#FF7200]",
            accent: "#FF7200",
            subtitle: "Total recorded visits",
        },
        {
            title: "Unique Visitors",
            value: data?.uniqueVisitors,
            icon: IconUsers,
            color: "bg-blue-50 text-blue-600",
            accent: "#31527B",
            subtitle: "Distinct tracked sessions",
        },
        {
            title: "Countries",
            value: data?.countriesCount,
            icon: IconWorld,
            color: "bg-emerald-50 text-emerald-600",
            accent: "#159B87",
            subtitle: "Countries detected",
        },
        {
            title: "UTM Visits",
            value: data?.utmVisits,
            icon: IconLink,
            color: "bg-purple-50 text-purple-600",
            accent: "#8B5CF6",
            subtitle: "Campaign tagged visits",
        },
    ];

    return (
        <div className="space-y-5 p-3 sm:p-4 lg:p-5">
            {/* HEADER */}
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                    <div className="flex items-center gap-2">
                        <h2 className="text-[16px] font-extrabold tracking-tight text-[#191815]">
                            Visitor Analytics
                        </h2>

                        <span className="rounded-md bg-orange-50 px-2 py-1 text-[8px] font-bold tracking-wide text-[#FF7200]">
                            ANALYTICS
                        </span>
                    </div>

                    <p className="mt-1 text-[9px] text-[#948D83]">
                        Monitor website traffic, visitor activity and acquisition sources.
                    </p>
                </div>

                <div className="flex items-center gap-2">
                    <select
                        value={days}
                        onChange={(e) => setDays(e.target.value)}
                        className="h-8 rounded-lg border border-[#EAE5DE] bg-white px-2.5 text-[9px] font-semibold text-[#655F56] outline-none focus:border-[#FF7200]"
                    >
                        <option value="7">Last 7 Days</option>
                        <option value="30">Last 30 Days</option>
                        <option value="90">Last 90 Days</option>
                    </select>

                    <button
                        type="button"
                        onClick={fetchAnalytics}
                        disabled={loading}
                        className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-[#FF7200] px-3 text-[9px] font-bold text-white shadow-sm transition hover:bg-[#E85F00] disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        <IconRefresh
                            size={14}
                            className={loading ? "animate-spin" : ""}
                        />
                        <span>Refresh</span>
                    </button>
                </div>
            </div>

            {/* SECTION 1: OVERVIEW */}
            <section className="space-y-3">
                <div className="flex items-center gap-2">
                    <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-orange-50 text-[#FF7200]">
                        <IconActivity size={15} />
                    </div>

                    <div>
                        <h3 className="text-[11px] font-extrabold text-[#191815]">
                            Visitor Overview
                        </h3>
                        <p className="text-[8px] text-[#999187]">
                            Key website performance indicators
                        </p>
                    </div>
                </div>

                <div className="grid grid-cols-2 gap-2.5 sm:gap-3 xl:grid-cols-4">
                    {stats.map((item) => (
                        <StatCard
                            key={item.title}
                            {...item}
                            loading={loading}
                        />
                    ))}
                </div>
            </section>

            {/* SECTION 2: TRAFFIC INSIGHTS */}
            <section className="space-y-3">
                <div className="flex items-center gap-2">
                    <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-orange-50 text-[#FF7200]">
                        <IconChartLine size={15} />
                    </div>

                    <div>
                        <h3 className="text-[11px] font-extrabold text-[#191815]">
                            Traffic Insights
                        </h3>
                        <p className="text-[8px] text-[#999187]">
                            Traffic trends and visitor acquisition
                        </p>
                    </div>
                </div>

                <div className="grid grid-cols-1 items-stretch gap-3 xl:grid-cols-2">
                    <TrafficChart
                        data={data?.dailyVisits || []}
                        loading={loading}
                        days={days}
                    />

                    <TrafficSources
                        data={data?.trafficSources || []}
                        loading={loading}
                    />
                </div>
            </section>

            {/* ERROR */}
            {error && (
                <div className="flex items-center justify-between gap-3 rounded-lg border border-red-100 bg-red-50 px-3 py-2.5">
                    <p className="text-[9px] font-medium text-red-600">
                        {error}
                    </p>

                    <button
                        type="button"
                        onClick={fetchAnalytics}
                        className="shrink-0 text-[9px] font-bold text-red-700 underline"
                    >
                        Retry
                    </button>
                </div>
            )}
        </div>
    );
}
