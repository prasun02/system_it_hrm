import { NextRequest, NextResponse } from "next/server";
import { createDemoSessionToken, DEMO_SESSION_COOKIE } from "@/lib/demo-session";

export async function POST(request: NextRequest) {
  if (process.env.DEMO_MODE === "false") return NextResponse.json({ error: "Demo mode is disabled." }, { status: 404 });
  const response = NextResponse.redirect(new URL("/demo-control", request.url), 303);
  response.cookies.set(DEMO_SESSION_COOKIE, await createDemoSessionToken(), { httpOnly: true, sameSite: "lax", secure: request.nextUrl.protocol === "https:", maxAge: 60 * 60 * 12, path: "/" });
  return response;
}

