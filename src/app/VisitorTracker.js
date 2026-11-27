
"use client";

import { useEffect, useRef } from "react";
import { usePathname, useSearchParams } from "next/navigation";

const API_URL = (
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"
).replace(/\/+$/, "");

function getSessionId() {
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
}

export default function VisitorTracker() {
    const pathname = usePathname();
    const searchParams = useSearchParams();
    const lastTracked = useRef("");

    const query = searchParams.toString();

    useEffect(() => {
        if (!pathname) return;

        const currentUrl =
            pathname + (query ? `?${query}` : "");

        if (lastTracked.current === currentUrl) return;

        lastTracked.current = currentUrl;

        const controller = new AbortController();

        const track = async () => {
            try {
                const sessionId = getSessionId();

                await fetch(`${API_URL}/api/visitors/page`, {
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
                    signal: controller.signal,
                });
            } catch (error) {
                if (error.name !== "AbortError") {
                    console.error(
                        "Visitor tracking failed:",
                        error.message
                    );
                }
            }
        };

        track();

        return () => controller.abort();
    }, [pathname, query]);

    return null;
}
