import { NextResponse } from "next/server";
import { auth } from "@/auth";

// The whole site needs Google sign-in. Signed-out visitors are sent to /signin;
// API calls without a session get 401. The API routes also check the session themselves.
// The Privacy Policy and Terms stay public: Google and visitors must be able to read them before signing in.
const PUBLIC_PAGES = ["/privacy", "/terms"];

export default auth((req) => {
  const { pathname, search } = req.nextUrl;

  if (PUBLIC_PAGES.includes(pathname)) return;
  if (req.auth) {
    if (pathname === "/signin") return NextResponse.redirect(new URL("/", req.nextUrl));
    return;
  }
  if (pathname === "/signin") return;
  if (pathname.startsWith("/api/")) return NextResponse.json({ ok: false, code: "unauthorized" }, { status: 401 });

  const url = new URL("/signin", req.nextUrl);
  if (pathname !== "/") url.searchParams.set("callbackUrl", pathname + search);
  return NextResponse.redirect(url);
});

export const config = {
  // Everything except the Auth.js endpoints and static files.
  matcher: ["/((?!api/auth|_next/static|_next/image|favicon.ico|.*\\.(?:png|jpg|jpeg|svg|ico|webp)$).*)"],
};
