import OpenAI from "openai";

function getClient(): OpenAI {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    throw new Error("OPENAI_API_KEY environment variable is not set");
  }
  return new OpenAI({ apiKey });
}

export async function streamCompletion(
  systemPrompt: string,
  userPrompt: string,
  existingHtml?: string
): Promise<ReadableStream> {
  const openai = getClient();

  const messages: OpenAI.Chat.Completions.ChatCompletionMessageParam[] = [
    { role: "system", content: systemPrompt },
  ];

  if (existingHtml) {
    messages.push({
      role: "assistant",
      content: existingHtml,
    });
  }

  messages.push({ role: "user", content: userPrompt });

  const model = process.env.OPENAI_MODEL || "gpt-4o";

  const response = await openai.chat.completions.create({
    model,
    messages,
    stream: true,
    max_completion_tokens: 16384,
    temperature: 0.7,
  });

  const encoder = new TextEncoder();

  return new ReadableStream({
    async start(controller) {
      try {
        for await (const chunk of response) {
          const text = chunk.choices[0]?.delta?.content || "";
          if (text) {
            controller.enqueue(encoder.encode(text));
          }
        }
        controller.close();
      } catch (error) {
        controller.error(error);
      }
    },
  });
}
