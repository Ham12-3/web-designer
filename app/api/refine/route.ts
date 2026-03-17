import { NextRequest } from "next/server";
import { streamCompletion } from "@/lib/openai";
import { SYSTEM_PROMPT, buildRefinePrompt } from "@/lib/prompts";
import type { RefineRequest } from "@/lib/types";

export async function POST(req: NextRequest) {
  try {
    const body: RefineRequest = await req.json();

    const userPrompt = buildRefinePrompt(body.instruction);

    const stream = await streamCompletion(
      SYSTEM_PROMPT,
      userPrompt,
      body.html
    );

    return new Response(stream, {
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Cache-Control": "no-cache",
        Connection: "keep-alive",
      },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    console.error("Refine error:", message);
    return new Response(
      JSON.stringify({ error: message }),
      { status: 500, headers: { "Content-Type": "application/json" } }
    );
  }
}
