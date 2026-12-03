import { NextResponse } from "next/server";

export const maxDuration = 60;

const RAILWAY_BACKEND_URL = "https://innovative-acceptance-production-332877fd.up.railway.app";

function resolveBackendBase(): string {
  const configured = (process.env.BACKEND_URL || process.env.NEXT_PUBLIC_API_URL || "").trim();
  if (process.env.NODE_ENV === "production") {
    // Ignore stale localhost or old Vercel service-binding URLs in production
    if (
      configured &&
      !configured.includes("localhost") &&
      !configured.includes("127.0.0.1") &&
      !configured.includes(".vercel.app")
    ) {
      return configured;
    }
    return RAILWAY_BACKEND_URL;
  }
  return configured || "http://localhost:8000";
}

export async function POST(request: Request) {
  try {
    const body = await request.json();

    const backendBase = resolveBackendBase();
    const targetUrl = new URL("judgement", backendBase.replace(/\/$/, "") + "/");

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 55000);

    let response: Response;
    try {
      response = await fetch(targetUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
        signal: controller.signal,
      });
    } finally {
      clearTimeout(timer);
    }

    const text = await response.text();
    let data: unknown;
    try {
      data = JSON.parse(text);
    } catch {
      return NextResponse.json(
        {
          error: "Backend returned an invalid response.",
          detail: text.slice(0, 300),
        },
        { status: response.status || 502 }
      );
    }

    return NextResponse.json(data, { status: response.status });
  } catch (err: unknown) {
    const message =
      err instanceof Error ? err.message : "Failed to communicate with backend service.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
