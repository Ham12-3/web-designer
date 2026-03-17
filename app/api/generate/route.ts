import { NextRequest } from "next/server";
import { streamCompletion } from "@/lib/openai";
import { SYSTEM_PROMPT, buildGeneratePrompt } from "@/lib/prompts";
import type { DesignRequest } from "@/lib/types";

export async function POST(req: NextRequest) {
  try {
    const body: DesignRequest = await req.json();
    const userPrompt = buildGeneratePrompt(body.prompt);
    const stream = await streamCompletion(SYSTEM_PROMPT, userPrompt);

    return new Response(stream, {
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Cache-Control": "no-cache",
        Connection: "keep-alive",
      },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    console.error("Generate error:", message);
    return new Response(
      JSON.stringify({ error: message }),
      { status: 500, headers: { "Content-Type": "application/json" } }
    );
  }
}
