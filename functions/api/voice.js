
export async function onRequestPost({ request, env }) {
  try {
    const body = await request.json();

    const text = typeof body.text === "string"
      ? body.text.trim()
      : "";

    if (!text) {
      return Response.json(
        { error: "Text is required." },
        { status: 400 }
      );
    }

    if (text.length > 3000) {
      return Response.json(
        { error: "Text is too long." },
        { status: 400 }
      );
    }

    if (!env.AI) {
      return Response.json(
        { error: "Cloudflare AI binding is not configured." },
        { status: 503 }
      );
    }

    const result = await env.AI.run(
      "@cf/myshell-ai/melotts",
      {
        prompt: text,
        lang: body.language === "hi" ? "hi" : "en"
      }
    );

    if (!result || !result.audio) {
      return Response.json(
        { error: "Voice generation returned no audio." },
        { status: 502 }
      );
    }

    return new Response(
      Uint8Array.from(atob(result.audio), c => c.charCodeAt(0)),
      {
        headers: {
          "Content-Type": "audio/wav",
          "Cache-Control": "no-store"
        }
      }
    );

  } catch (error) {
    return Response.json(
      { error: "Voice generation failed." },
      { status: 500 }
    );
  }
}
