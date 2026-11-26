
import { NextResponse } from "next/server";

export function middleware(request) {
    const token = request.cookies.get("admin_token")?.value;

    console.log("Admin Middleware Executed");
    console.log("Token Found:", !!token);
    console.log("Path:", request.nextUrl.pathname);

    if (!token) {
        return NextResponse.redirect(
            new URL("/admin/auth", request.url)
        );
    }

    return NextResponse.next();
}

export const config = {
    matcher: ["/admin/dashboard/:path*", "/admin/users/:path*", "/admin/services/:path*", "/admin/payments/:path*", "/admin/transactions/:path*", "/admin/reports/:path*", "/admin/settings/:path*"],
};
