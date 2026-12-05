import { NextResponse } from "next/server";
import { MEMBER_COOKIE } from "@/lib/member-demo/core";

export async function POST(request: Request) {
  const res = NextResponse.redirect(new URL("/account", new URL(request.url).origin), 303);
  res.cookies.set(MEMBER_COOKIE, "", { httpOnly: true, secure: true, sameSite: "lax", path: "/", maxAge: 0 });
  return res;
}
