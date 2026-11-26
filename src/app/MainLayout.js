
"use client";

import { Suspense } from "react";
import { usePathname } from "next/navigation";

import Footer from "./layouts/footer";
import Header from "./layouts/header";

export default function MainLayout({ children }) {
    const pathname = usePathname();

    const isAdminRoute =
        pathname === "/admin" || pathname.startsWith("/admin/");

    if (isAdminRoute) {
        return (
            <div className="min-h-screen w-full">
                {children}
            </div>
        );
    }

    return (
        <div className="min-h-screen flex flex-col bg-white">
            <Suspense fallback={<div className="min-h-[80px] bg-white" />}>
                <Header />
            </Suspense>

            <main className="flex-1 w-full">
                {children}
            </main>

            <Suspense fallback={<div className="min-h-[100px] bg-white" />}>
                <Footer />
            </Suspense>
        </div>
    );
}
