import { NextResponse } from "next/server";

const RAILWAY_BACKEND_URL = "https://innovative-acceptance-production-332877fd.up.railway.app";

function resolveBackendBase(): string {
  const configured = (process.env.BACKEND_URL || process.env.NEXT_PUBLIC_API_URL || "").trim();
  if (process.env.NODE_ENV === "production") {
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

export async function GET() {
  try {
    const backendBase = resolveBackendBase();
    const targetUrl = new URL("health", backendBase.replace(/\/$/, "") + "/");

    const response = await fetch(targetUrl);
    const text = await response.text();
    let data: unknown;
    try {
      data = JSON.parse(text);
    } catch {
      return NextResponse.json(
        {
          status: "error",
          error: "Backend returned an unexpected response",
          detail: text.slice(0, 300),
        },
        { status: response.status || 500 }
      );
    }

    return NextResponse.json(data, { status: response.status });
  } catch (err: unknown) {
    const message =
      err instanceof Error ? err.message : "Failed to communicate with backend service.";
    return NextResponse.json({ status: "error", error: message }, { status: 500 });
  }
}
