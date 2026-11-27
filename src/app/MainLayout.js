
"use client";

import { Suspense } from "react";
import { usePathname } from "next/navigation";

import Footer from "./layouts/footer";
import Header from "./layouts/header";

function MainLayoutContent({ children }) {
    const pathname = usePathname();

    const isAdminRoute =
        pathname === "/admin" ||
        pathname.startsWith("/admin/");

    if (isAdminRoute) {
        return (
            <div className="min-h-screen w-full">
                {children}
            </div>
        );
    }

    return (
        <div className="min-h-screen flex flex-col bg-white">
            <Header />

            <main className="flex-1 w-full">
                {children}
            </main>

            <Footer />
        </div>
    );
}

export default function MainLayout({ children }) {
    return (
        <Suspense
            fallback={
                <div className="min-h-screen w-full bg-white" />
            }
        >
            <MainLayoutContent>
                {children}
            </MainLayoutContent>
        </Suspense>
    );
}
