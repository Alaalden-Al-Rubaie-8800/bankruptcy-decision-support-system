import { NextResponse } from "next/server";

import { backendFetch } from "@/lib/backend";


export async function GET() {
  const response = await backendFetch(
    "/agent-actions/monitoring"
  );

  const body = await response.text();

  return new NextResponse(
    body,
    {
      status: response.status,
      headers: {
        "Content-Type":
          response.headers.get(
            "content-type"
          ) ?? "application/json",
      },
    }
  );
}