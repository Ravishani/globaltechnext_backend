
"use client";

import { useEffect, useRef } from "react";
import { usePathname, useSearchParams } from "next/navigation";

const API_URL = (
    process.env.NEXT_PUBLIC_API_URL || ""
).replace(/\/+$/, "");

function getSessionId() {
    try {
        let sessionId = sessionStorage.getItem("gtn_visitor_session");

        if (!sessionId) {
            sessionId =
                typeof crypto !== "undefined" &&
                typeof crypto.randomUUID === "function"
                    ? crypto.randomUUID()
                    : "gtn-" +
                      Date.now().toString(36) +
                      "-" +
                      Math.random().toString(36).slice(2);

            sessionStorage.setItem("gtn_visitor_session", sessionId);
        }

        return sessionId;
    } catch (error) {
        return (
            "gtn-" +
            Date.now().toString(36) +
            "-" +
            Math.random().toString(36).slice(2)
        );
    }
}

function shouldTrackPage(pathname) {
    if (!pathname) return false;

    const excludedPaths = [
        "/admin",
        "/api",
        "/_next",
        "/favicon.ico",
        "/robots.txt",
        "/sitemap.xml",
    ];

    return !excludedPaths.some(
        (path) =>
            pathname === path ||
            pathname.startsWith(`${path}/`)
    );
}

export default function VisitorTracker() {
    const pathname = usePathname();
    const searchParams = useSearchParams();

    const lastTracked = useRef("");
    const query = searchParams.toString();

    useEffect(() => {
        if (!pathname || !API_URL) return;

        if (!shouldTrackPage(pathname)) {
            lastTracked.current = "";
            return;
        }

        const currentUrl =
            pathname + (query ? `?${query}` : "");

        if (lastTracked.current === currentUrl) return;

        lastTracked.current = currentUrl;

        let cancelled = false;

        const trackVisitor = async () => {
            try {
                const sessionId = getSessionId();

                const response = await fetch(
                    `${API_URL}/api/visitors/page`,
                    {
                        method: "POST",
                        headers: {
                            "Content-Type": "application/json",
                        },
                        body: JSON.stringify({
                            url: currentUrl,
                            title: document.title,
                            referrer: document.referrer,
                            sessionId,
                        }),
                        keepalive: true,
                    }
                );

                if (!response.ok) {
                    throw new Error(
                        `HTTP ${response.status}`
                    );
                }

                if (!cancelled) {
                    console.log(
                        "Visitor tracked successfully:",
                        currentUrl
                    );
                }
            } catch (error) {
                if (!cancelled) {
                    console.error(
                        "Visitor tracking failed:",
                        error.message
                    );

                    if (lastTracked.current === currentUrl) {
                        lastTracked.current = "";
                    }
                }
            }
        };

        trackVisitor();

        return () => {
            cancelled = true;
        };
    }, [pathname, query]);

    return null;
}
