
"use client";

import Link from "next/link";

import {
    IconActivity,
    IconArrowDownRight,
    IconArrowUpRight,
    IconChartBar,
    IconChevronRight,
    IconCreditCard,
    IconDotsVertical,
    IconFileAnalytics,
    IconMessageCircle,
    IconPlus,
    IconUsers,
    IconWallet,
} from "@tabler/icons-react";

const stats = [
    {
        title: "Total Revenue",
        value: "₹12,84,500",
        change: "+12.8%",
        positive: true,
        icon: IconWallet,
        color: "bg-orange-50 text-[#FF7200]",
    },
    {
        title: "Total Transactions",
        value: "8,549",
        change: "+8.2%",
        positive: true,
        icon: IconActivity,
        color: "bg-blue-50 text-blue-600",
    },
    {
        title: "Active Users",
        value: "2,845",
        change: "+5.4%",
        positive: true,
        icon: IconUsers,
        color: "bg-emerald-50 text-emerald-600",
    },
    {
        title: "Pending Payments",
        value: "₹48,250",
        change: "-2.4%",
        positive: false,
        icon: IconCreditCard,
        color: "bg-purple-50 text-purple-600",
    },
];

const transactions = [
    {
        id: "#GTN-10482",
        name: "Rahul Sharma",
        email: "rahul@gmail.com",
        service: "Mobile Recharge",
        date: "25 Nov, 2026",
        amount: "₹2,500",
        status: "Success",
    },
    {
        id: "#GTN-10481",
        name: "Priya Verma",
        email: "priya@gmail.com",
        service: "BBPS Payment",
        date: "25 Nov, 2026",
        amount: "₹1,850",
        status: "Pending",
    },
    {
        id: "#GTN-10480",
        name: "Amit Kumar",
        email: "amit@gmail.com",
        service: "DMT Transfer",
        date: "24 Nov, 2026",
        amount: "₹5,000",
        status: "Success",
    },
    {
        id: "#GTN-10479",
        name: "Neha Singh",
        email: "neha@gmail.com",
        service: "Gift Card",
        date: "24 Nov, 2026",
        amount: "₹999",
        status: "Failed",
    },
    {
        id: "#GTN-10478",
        name: "Vikas Gupta",
        email: "vikas@gmail.com",
        service: "Utility Payment",
        date: "23 Nov, 2026",
        amount: "₹3,200",
        status: "Success",
    },
];

const chartData = [
    { day: "Mon", value: 45 },
    { day: "Tue", value: 68 },
    { day: "Wed", value: 52 },
    { day: "Thu", value: 85 },
    { day: "Fri", value: 60 },
    { day: "Sat", value: 95 },
    { day: "Sun", value: 72 },
];

function StatCard({ item }) {
    const Icon = item.icon;

    return (
        <div className="rounded-xl border border-[#EAE5DE] bg-white p-4 transition duration-200 hover:-translate-y-0.5 hover:shadow-[0_8px_25px_rgba(25,24,21,0.05)] sm:p-5">
            <div className="flex items-start justify-between gap-3">
                <div>
                    <p className="text-[10px] font-semibold text-[#8D867C]">
                        {item.title}
                    </p>

                    <h3 className="mt-2 text-[21px] font-extrabold tracking-tight text-[#191815]">
                        {item.value}
                    </h3>
                </div>

                <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${item.color}`}>
                    <Icon size={20} stroke={1.8} />
                </div>
            </div>

            <div className="mt-3 flex items-center gap-1.5">
                <span className={`flex items-center gap-0.5 text-[9px] font-bold ${item.positive ? "text-emerald-600" : "text-red-500"}`}>
                    {item.positive ? (
                        <IconArrowUpRight size={13} />
                    ) : (
                        <IconArrowDownRight size={13} />
                    )}
                    {item.change}
                </span>

                <span className="text-[9px] text-[#A49D93]">
                    vs last month
                </span>
            </div>
        </div>
    );
}

function RevenueChart() {
    return (
        <div className="rounded-xl border border-[#EAE5DE] bg-white p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h3 className="text-[13px] font-bold text-[#191815]">
                        Revenue Overview
                    </h3>
                    <p className="mt-1 text-[9px] text-[#999187]">
                        Your revenue performance this week
                    </p>
                </div>

                <select className="h-8 rounded-lg border border-[#EAE5DE] bg-[#FBFAF7] px-2 text-[9px] font-semibold text-[#655F56] outline-none transition focus:border-[#FF7200]">
                    <option>This Week</option>
                    <option>This Month</option>
                    <option>This Year</option>
                </select>
            </div>

            <div className="mt-7 flex h-[190px] gap-3">
                <div className="flex flex-col justify-between pb-6 text-[8px] text-[#A59E94]">
                    <span>₹10k</span>
                    <span>₹7.5k</span>
                    <span>₹5k</span>
                    <span>₹2.5k</span>
                    <span>₹0</span>
                </div>

                <div className="relative flex flex-1 items-end justify-around gap-2 pb-6">
                    <div className="pointer-events-none absolute inset-x-0 top-0 bottom-6 flex flex-col justify-between">
                        {[0, 1, 2, 3, 4].map((line) => (
                            <div
                                key={line}
                                className="w-full border-t border-dashed border-[#EEEAE4]"
                            />
                        ))}
                    </div>

                    {chartData.map((item, index) => (
                        <div
                            key={item.day}
                            className="relative z-10 flex h-full flex-1 flex-col items-center justify-end"
                        >
                            <div
                                className={`w-full max-w-[32px] rounded-t-md transition-all duration-300 hover:opacity-80 ${
                                    index === 5
                                        ? "bg-[#FF7200]"
                                        : "bg-[#FFE1CC]"
                                }`}
                                style={{ height: `${item.value}%` }}
                            />

                            <span className="absolute -bottom-6 text-[8px] font-medium text-[#9C958B]">
                                {item.day}
                            </span>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}

function PaymentSummary() {
    const paymentStats = [
        {
            label: "Successful",
            value: "64%",
            color: "bg-[#FF7200]",
        },
        {
            label: "Pending",
            value: "21%",
            color: "bg-emerald-500",
        },
        {
            label: "Failed",
            value: "15%",
            color: "bg-[#E8E3DB]",
        },
    ];

    return (
        <div className="rounded-xl border border-[#EAE5DE] bg-white p-4 sm:p-5">
            <div>
                <h3 className="text-[13px] font-bold text-[#191815]">
                    Payment Summary
                </h3>
                <p className="mt-1 text-[9px] text-[#999187]">
                    Transaction status distribution
                </p>
            </div>

            <div className="flex flex-col items-center justify-center py-5">
                <div className="relative flex h-[145px] w-[145px] items-center justify-center rounded-full bg-[conic-gradient(#FF7200_0deg_230deg,#16A36A_230deg_305deg,#E8E3DB_305deg_360deg)]">
                    <div className="flex h-[105px] w-[105px] flex-col items-center justify-center rounded-full bg-white">
                        <span className="text-[21px] font-extrabold text-[#191815]">
                            8,549
                        </span>
                        <span className="mt-0.5 text-[9px] text-[#999187]">
                            Total Payments
                        </span>
                    </div>
                </div>
            </div>

            <div className="space-y-3">
                {paymentStats.map((item) => (
                    <div
                        key={item.label}
                        className="flex items-center justify-between"
                    >
                        <div className="flex items-center gap-2">
                            <span className={`h-2 w-2 rounded-full ${item.color}`} />
                            <span className="text-[10px] font-medium text-[#777066]">
                                {item.label}
                            </span>
                        </div>

                        <span className="text-[10px] font-bold text-[#29251F]">
                            {item.value}
                        </span>
                    </div>
                ))}
            </div>
        </div>
    );
}



export default function Dashboard() {
    const quickLinks = [
        {
            title: "Manage Users",
            desc: "View and manage platform users",
            icon: IconUsers,
            href: "/admin/users",
        },
        {
            title: "Payment Reports",
            desc: "Track payment and revenue reports",
            icon: IconFileAnalytics,
            href: "/admin/reports",
        },
        {
            title: "Support Messages",
            desc: "Check customer queries and support",
            icon: IconMessageCircle,
            href: "/admin/support",
        },
    ];

    return (
        <div className="space-y-5 p-4 sm:p-5 lg:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h2 className="text-[17px] font-extrabold tracking-tight text-[#191815]">
                        Dashboard Overview
                    </h2>
                    <p className="mt-1 text-[10px] text-[#948D83]">
                        Monitor your business performance and activities.
                    </p>
                </div>

                <Link
                    href="/admin/transactions"
                    className="inline-flex h-9 items-center gap-2 rounded-lg bg-[#FF7200] px-3.5 text-[10px] font-bold text-white shadow-sm shadow-orange-200 transition hover:bg-[#E85F00]"
                >
                    <IconPlus size={15} />
                    New Transaction
                </Link>
            </div>

            <section className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
                {stats.map((item) => (
                    <StatCard key={item.title} item={item} />
                ))}
            </section>

            <section className="grid grid-cols-1 gap-4 xl:grid-cols-[1.7fr_1fr]">
                <RevenueChart />
                <PaymentSummary />
            </section>

          
            <section className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                {quickLinks.map((item) => {
                    const Icon = item.icon;

                    return (
                        <Link
                            key={item.title}
                            href={item.href}
                            className="group flex items-center gap-3 rounded-xl border border-[#EAE5DE] bg-white p-4 transition hover:-translate-y-0.5 hover:border-[#FF7200]/30 hover:shadow-[0_8px_25px_rgba(25,24,21,0.05)]"
                        >
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-orange-50 text-[#FF7200] transition group-hover:bg-[#FF7200] group-hover:text-white">
                                <Icon size={19} />
                            </div>

                            <div className="min-w-0 flex-1">
                                <h4 className="text-[11px] font-bold text-[#302C26]">
                                    {item.title}
                                </h4>
                                <p className="mt-1 text-[9px] text-[#999187]">
                                    {item.desc}
                                </p>
                            </div>

                            <IconChevronRight
                                size={16}
                                className="text-[#B0A99F] transition group-hover:translate-x-0.5 group-hover:text-[#FF7200]"
                            />
                        </Link>
                    );
                })}
            </section>
        </div>
    );
}
