import { NextResponse } from "next/server";

export function jsonSuccess<T>(data: T, status = 200) {
  return NextResponse.json({ success: true, data }, { status });
}

export function jsonError(error: string, status = 400, code?: string) {
  return NextResponse.json({ success: false, error, code }, { status });
}

export function getClientMeta(request: Request) {
  return {
    ip: request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local",
    userAgent: request.headers.get("user-agent") ?? "unknown",
  };
}
