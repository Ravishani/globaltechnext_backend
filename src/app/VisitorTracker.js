
"use client";

import { useEffect, useRef } from "react";
import { usePathname, useSearchParams } from "next/navigation";

const API_URL = (
    process.env.NEXT_PUBLIC_API_URL || ""
).replace(/\/+$/, "");

const SESSION_KEY = "gtn_visitor_session";
const FIRST_TOUCH_KEY = "gtn_first_touch";
const LAST_TOUCH_KEY = "gtn_last_touch";

let fallbackSessionId = null;

function generateId() {
    return (
        typeof crypto !== "undefined" &&
        typeof crypto.randomUUID === "function"
    )
        ? crypto.randomUUID()
        : "gtn-" +
              Date.now().toString(36) +
              "-" +
              Math.random().toString(36).slice(2);
}

function getStorageValue(storage, key) {
    try {
        return storage.getItem(key);
    } catch (error) {
        return null;
    }
}

function setStorageValue(storage, key, value) {
    try {
        storage.setItem(key, value);
    } catch (error) {
        // Storage unavailable
    }
}

function getSessionId() {
    try {
        let sessionId = sessionStorage.getItem(SESSION_KEY);

        if (!sessionId) {
            sessionId = generateId();
            sessionStorage.setItem(SESSION_KEY, sessionId);
        }

        return sessionId;
    } catch (error) {
        if (!fallbackSessionId) {
            fallbackSessionId = generateId();
        }

        return fallbackSessionId;
    }
}

function getSourceLabel(source) {
    const value = String(source || "").toLowerCase();

    const labels = {
        google: "Google",
        bing: "Bing",
        yahoo: "Yahoo",
        duckduckgo: "DuckDuckGo",
        facebook: "Facebook",
        fb: "Facebook",
        instagram: "Instagram",
        linkedin: "LinkedIn",
        youtube: "YouTube",
        twitter: "X / Twitter",
        x: "X / Twitter",
        pinterest: "Pinterest",
        whatsapp: "WhatsApp",
        telegram: "Telegram",
        tiktok: "TikTok",
    };

    return labels[value] || source || "Other";
}

function getTrafficDetails(referrer, searchParams) {
    const utmSource = searchParams.get("utm_source") || "";
    const utmMedium = searchParams.get("utm_medium") || "";
    const utmCampaign = searchParams.get("utm_campaign") || "";
    const utmTerm = searchParams.get("utm_term") || "";
    const utmContent = searchParams.get("utm_content") || "";

    const hasUtm = Boolean(
        utmSource ||
        utmMedium ||
        utmCampaign ||
        utmTerm ||
        utmContent
    );

    let source = "Direct";
    let sourceType = "Direct";
    let medium = "direct";

    if (hasUtm) {
        const normalizedSource = utmSource.toLowerCase();
        const normalizedMedium = utmMedium.toLowerCase();

        source = getSourceLabel(utmSource || "Campaign");

        if (
            ["cpc", "ppc", "paid", "paid_search"].includes(
                normalizedMedium
            )
        ) {
            sourceType = "Paid Search";
        } else if (
            ["paid_social", "social_paid"].includes(
                normalizedMedium
            )
        ) {
            sourceType = "Paid Social";
        } else if (
            ["social", "organic_social"].includes(
                normalizedMedium
            )
        ) {
            sourceType = "Social";
        } else if (normalizedMedium === "organic") {
            sourceType = "Organic Search";
        } else if (normalizedMedium === "email") {
            sourceType = "Email";
        } else {
            sourceType = "Campaign";
        }

        if (normalizedSource === "google" && !utmMedium) {
            sourceType = "Campaign";
        }

        medium = utmMedium || "campaign";
    } else if (referrer) {
        try {
            const referrerUrl = new URL(referrer);
            const host = referrerUrl.hostname
                .toLowerCase()
                .replace(/^www\./, "");

            const searchEngines = [
                "google.com",
                "google.co.in",
                "bing.com",
                "yahoo.com",
                "duckduckgo.com",
                "yandex.com",
                "baidu.com",
                "ecosia.org",
            ];

            const socialPlatforms = [
                { domain: "facebook.com", name: "Facebook" },
                { domain: "fb.com", name: "Facebook" },
                { domain: "instagram.com", name: "Instagram" },
                { domain: "linkedin.com", name: "LinkedIn" },
                { domain: "youtube.com", name: "YouTube" },
                { domain: "youtu.be", name: "YouTube" },
                { domain: "twitter.com", name: "X / Twitter" },
                { domain: "x.com", name: "X / Twitter" },
                { domain: "pinterest.com", name: "Pinterest" },
                { domain: "tiktok.com", name: "TikTok" },
                { domain: "whatsapp.com", name: "WhatsApp" },
                { domain: "t.me", name: "Telegram" },
            ];

            const isSearchEngine = searchEngines.some(
                (domain) =>
                    host === domain ||
                    host.endsWith("." + domain)
            );

            const social = socialPlatforms.find(
                (platform) =>
                    host === platform.domain ||
                    host.endsWith("." + platform.domain)
            );

            const currentHost = window.location.hostname
                .toLowerCase()
                .replace(/^www\./, "");

            if (
                host === currentHost ||
                host.endsWith("." + currentHost)
            ) {
                source = "Direct";
                sourceType = "Direct";
                medium = "direct";
            } else if (isSearchEngine) {
                source = getSourceLabel(
                    host.split(".")[0] === "google"
                        ? "google"
                        : host.split(".")[0]
                );
                sourceType = "Organic Search";
                medium = "organic";
            } else if (social) {
                source = social.name;
                sourceType = "Social";
                medium = "social";
            } else {
                source = host;
                sourceType = "Referral";
                medium = "referral";
            }
        } catch (error) {
            source = "Direct";
            sourceType = "Direct";
            medium = "direct";
        }
    }

    return {
        source,
        sourceType,
        medium,
        referrer: referrer || "",
        utmSource,
        utmMedium,
        utmCampaign,
        utmTerm,
        utmContent,
        capturedAt: new Date().toISOString(),
    };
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

function getAttribution(searchParams) {
    const currentReferrer = document.referrer || "";

    const firstTouchRaw = getStorageValue(
        sessionStorage,
        FIRST_TOUCH_KEY
    );

    const lastTouchRaw = getStorageValue(
        sessionStorage,
        LAST_TOUCH_KEY
    );

    let firstTouch = null;
    let lastTouch = null;

    try {
        firstTouch = firstTouchRaw
            ? JSON.parse(firstTouchRaw)
            : null;
    } catch (error) {
        firstTouch = null;
    }

    try {
        lastTouch = lastTouchRaw
            ? JSON.parse(lastTouchRaw)
            : null;
    } catch (error) {
        lastTouch = null;
    }

    const hasUtm = [
        "utm_source",
        "utm_medium",
        "utm_campaign",
        "utm_term",
        "utm_content",
    ].some((key) => searchParams.has(key));

    if (!firstTouch) {
        firstTouch = getTrafficDetails(
            currentReferrer,
            searchParams
        );

        setStorageValue(
            sessionStorage,
            FIRST_TOUCH_KEY,
            JSON.stringify(firstTouch)
        );
    }

    if (!lastTouch || hasUtm) {
        lastTouch = getTrafficDetails(
            hasUtm ? currentReferrer : currentReferrer,
            searchParams
        );

        setStorageValue(
            sessionStorage,
            LAST_TOUCH_KEY,
            JSON.stringify(lastTouch)
        );
    }

    return {
        firstTouch,
        lastTouch,
    };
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

                const attribution = getAttribution(
                    new URLSearchParams(query)
                );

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
                            referrer: document.referrer || "",
                            sessionId,
                            firstTouch: attribution.firstTouch,
                            lastTouch: attribution.lastTouch,
                            trafficSource:
                                attribution.lastTouch.source,
                            sourceType:
                                attribution.lastTouch.sourceType,
                            utmSource:
                                attribution.lastTouch.utmSource,
                            utmMedium:
                                attribution.lastTouch.utmMedium,
                            utmCampaign:
                                attribution.lastTouch.utmCampaign,
                            utmTerm:
                                attribution.lastTouch.utmTerm,
                            utmContent:
                                attribution.lastTouch.utmContent,
                        }),
                        keepalive: true,
                    }
                );

                if (!response.ok) {
                    throw new Error(`HTTP ${response.status}`);
                }

                if (!cancelled) {
                    console.log(
                        "Visitor tracked successfully:",
                        currentUrl,
                        attribution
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
