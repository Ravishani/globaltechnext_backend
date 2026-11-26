
import { Suspense } from "react";
import { notFound } from "next/navigation";

import ServicePageClient from "./ServicePageClient";

import {
    getServiceBySlug,
    getServices,
    getImageUrl,
} from "../../lib/services";

const SITE_URL = (
    process.env.NEXT_PUBLIC_SITE_URL || "https://globaltechnext.com"
).replace(/\/+$/, "");

function cleanText(value) {
    if (typeof value !== "string") {
        return "";
    }

    return value
        .replace(/<[^>]*>/g, " ")
        .replace(/&nbsp;/gi, " ")
        .replace(/&amp;/gi, "&")
        .replace(/&quot;/gi, '"')
        .replace(/&#39;/gi, "'")
        .replace(/\s+/g, " ")
        .trim();
}

function getKeywords(service) {
    const value =
        service?.metaKeywords ??
        service?.seoKeywords ??
        service?.keywords ??
        service?.metaTags ??
        service?.tags ??
        service?.focusKeyword ??
        [];

    let keywords = [];

    if (Array.isArray(value)) {
        keywords = value
            .map((item) => {
                if (typeof item === "string") {
                    return item.trim();
                }

                return (
                    item?.name ||
                    item?.title ||
                    item?.label ||
                    item?.value ||
                    ""
                );
            })
            .filter(Boolean);
    } else if (typeof value === "string") {
        keywords = value
            .split(",")
            .map((item) => item.trim())
            .filter(Boolean);
    }

    const serviceName = cleanText(service?.name);
    const category = cleanText(
        service?.categoryName || service?.categoryId?.name
    );

    if (
        serviceName &&
        !keywords.some(
            (keyword) =>
                keyword.toLowerCase() === serviceName.toLowerCase()
        )
    ) {
        keywords.unshift(serviceName);
    }

    if (
        category &&
        !keywords.some(
            (keyword) =>
                keyword.toLowerCase() === category.toLowerCase()
        )
    ) {
        keywords.push(category);
    }

    return [...new Set(keywords)];
}

function getServiceDescription(service) {
    return (
        cleanText(service?.metaDescription) ||
        cleanText(service?.seoDescription) ||
        cleanText(service?.shortDescription) ||
        cleanText(service?.description) ||
        cleanText(service?.tagline) ||
        `Explore ${service?.name || "our services"} by GlobalTechNext. Discover our solutions, features and digital services.`
    );
}

export async function generateMetadata({ params }) {
    const { slug } = await params;

    const service = await getServiceBySlug(slug);

    if (!service) {
        return {
            title: "Service Not Found | GlobalTechNext",
            description: "The requested service could not be found.",
            robots: {
                index: false,
                follow: false,
            },
        };
    }

    const title =
        cleanText(service.metaTitle) ||
        cleanText(service.seoTitle) ||
        `${service.name} | GlobalTechNext`;

    const description = getServiceDescription(service);

    const keywords = getKeywords(service);

    const image = getImageUrl(
        service.metaImage ||
        service.ogImage ||
        service.bannerImage ||
        service.image
    );

    const canonical =
        cleanText(service.canonicalUrl) ||
        `${SITE_URL}/services/${service.slug}`;

    const ogTitle =
        cleanText(service.ogTitle) || title;

    const ogDescription =
        cleanText(service.ogDescription) || description;

    return {
        title,
        description,
        keywords,

        alternates: {
            canonical,
        },

        openGraph: {
            title: ogTitle,
            description: ogDescription,
            url: canonical,
            siteName: "GlobalTechNext",
            type: "website",
            images: image
                ? [
                    {
                        url: image,
                        alt: service.name || title,
                    },
                ]
                : [],
        },

        twitter: {
            card: image ? "summary_large_image" : "summary",
            title: ogTitle,
            description: ogDescription,
            images: image ? [image] : [],
        },

        robots: {
            index: service.noIndex !== true,
            follow: true,
        },
    };
}

async function ServicePageContent({ params }) {
    const { slug } = await params;

    const [service, services] = await Promise.all([
        getServiceBySlug(slug),
        getServices(),
    ]);

    if (!service) {
        notFound();
    }

    const relatedServices = services
        .filter(
            (item) =>
                item.slug &&
                String(item.slug).toLowerCase() !==
                    String(slug).toLowerCase()
        )
        .slice(0, 3);

    return (
        <ServicePageClient
            service={service}
            relatedServices={relatedServices}
        />
    );
}

export default function ServicePage({ params }) {
    return (
        <Suspense
            fallback={
                <div className="min-h-screen bg-[#FCFAF7]" />
            }
        >
            <ServicePageContent params={params} />
        </Suspense>
    );
}
