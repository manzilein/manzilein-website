// proxy.ts   (Next.js 16; on Next.js 15 or older name the file middleware.ts
//             and the function `middleware`)
import { NextResponse, type NextRequest } from "next/server";

export function proxy(req: NextRequest) {
    const token = req.cookies.get("token")?.value; // use your real cookie name

    if (!token) {
        const url = new URL("/sign-in", req.url);
        url.searchParams.set("next", req.nextUrl.pathname);
        return NextResponse.redirect(url);
    }

    return NextResponse.next();
}

export const config = {
    matcher: ["/admin/:path*"],
};