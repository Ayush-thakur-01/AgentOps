import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const token = request.cookies.get("agentops_token")?.value;

    if (!token) {
      return NextResponse.json(
        { success: false, message: "Please sign in again." },
        { status: 401 }
      );
    }

    const { prompt } = await request.json();

    if (!prompt || typeof prompt !== "string" || !prompt.trim()) {
      return NextResponse.json(
        { success: false, message: "A prompt is required." },
        { status: 400 }
      );
    }

    const backendResponse = await fetch(
      `${process.env.BACKEND_URL}/api/v1/agent/jobs`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ prompt: prompt.trim() }),
        cache: "no-store",
      }
    );

    const data = await backendResponse.json();

    return NextResponse.json(data, {
      status: backendResponse.status,
    });
  } catch (error) {
    console.error("Agent job proxy error:", error);

    return NextResponse.json(
      { success: false, message: "Unable to connect to AgentOps backend." },
      { status: 500 }
    );
  }
}