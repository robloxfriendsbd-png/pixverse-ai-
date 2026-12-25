
export async function onRequestPost({ request, env }) {
  try {
    const body = await request.json();
    const prompt = typeof body.prompt === "string"
      ? body.prompt.trim()
      : "";

    if (!prompt) {
      return Response.json(
        { error: "Image prompt is required." },
        { status: 400 }
      );
    }

    if (prompt.length > 3000) {
      return Response.json(
        { error: "Prompt is too long." },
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
      "@cf/black-forest-labs/flux-1-schnell",
      {
        prompt,
        num_steps: 4
      }
    );

    if (!result || !result.image) {
      return Response.json(
        { error: "Image generation returned no image." },
        { status: 502 }
      );
    }

    return new Response(
      Uint8Array.from(atob(result.image), c => c.charCodeAt(0)),
      {
        headers: {
          "Content-Type": "image/png",
          "Cache-Control": "no-store"
        }
      }
    );

  } catch (error) {
    return Response.json(
      { error: "Image generation failed." },
      { status: 500 }
    );
  }
}
