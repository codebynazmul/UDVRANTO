import { NextResponse, type NextRequest } from "next/server";

export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;

  if (pathname === "/Careers" || pathname.startsWith("/Careers/")) {
    const lowerPath = `/careers${pathname.slice("/Careers".length)}`;
    const url = request.nextUrl.clone();
    url.pathname = lowerPath;
    url.search = search;
    return NextResponse.redirect(url, 308);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/Careers", "/Careers/:path*"],
};
