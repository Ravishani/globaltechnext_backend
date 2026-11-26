
import { NextResponse } from "next/server";

export function proxy(request) {
    const pathname = request.nextUrl.pathname;
    const token = request.cookies.get("admin_token")?.value;

    if (pathname === "/admin/auth") {
        if (token) {
            return NextResponse.redirect(
                new URL("/admin/dashboard", request.url)
            );
        }

        return NextResponse.next();
    }

    if (pathname.startsWith("/admin/") && !token) {
        const response = NextResponse.redirect(
            new URL("/admin/auth", request.url)
        );

        response.cookies.set(
            "auth_toast",
            "Not authenticated! Please login first to access the dashboard.",
            {
                httpOnly: false,
                secure: process.env.NODE_ENV === "production",
                sameSite: "lax",
                path: "/",
                maxAge: 10,
            }
        );

        return response;
    }

    return NextResponse.next();
}

export const config = {
    matcher: ["/admin/:path*"],
};
