
export async function onRequestPost({ request, env }) {
  try {
    if (!env.AI) {
      return Response.json(
        { error: "AI binding is not configured." },
        { status: 503 }
      );
    }

    const body = await request.json();
    const text = typeof body.text === "string"
      ? body.text.trim()
      : "";

    const target = typeof body.target === "string"
      ? body.target.trim()
      : "English";

    if (!text) {
      return Response.json(
        { error: "Text is required." },
        { status: 400 }
      );
    }

    if (text.length > 5000) {
      return Response.json(
        { error: "Text is too long." },
        { status: 400 }
      );
    }

    const result = await env.AI.run(
      "@cf/meta/llama-3.1-8b-instruct",
      {
        messages: [
          {
            role: "system",
            content: `You are PixVerse Translator. Translate the user's text accurately into ${target}. Preserve meaning, tone and formatting. Return only the translation.`
          },
          {
            role: "user",
            content: text
          }
        ],
        max_tokens: 1500
      }
    );

    return Response.json({
      success: true,
      translation: result.response || ""
    });

  } catch (error) {
    return Response.json(
      { error: "Translation failed." },
      { status: 500 }
    );
  }
}
