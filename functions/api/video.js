
export async function onRequestPost({ request, env }) {
  try {
    const body = await request.json();

    const prompt = typeof body.prompt === "string"
      ? body.prompt.trim()
      : "";

    if (!prompt) {
      return Response.json(
        { error: "Video prompt is required." },
        { status: 400 }
      );
    }

    if (prompt.length > 3000) {
      return Response.json(
        { error: "Prompt is too long." },
        { status: 400 }
      );
    }

    if (!env.VIDEO_API_URL || !env.VIDEO_API_KEY) {
      return Response.json({
        success: false,
        error: "Video provider is not configured yet."
      }, { status: 503 });
    }

    const providerResponse = await fetch(env.VIDEO_API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${env.VIDEO_API_KEY}`
      },
      body: JSON.stringify({
        prompt,
        aspect_ratio: ["9:16", "16:9", "1:1"].includes(body.aspect_ratio)
          ? body.aspect_ratio
          : "9:16"
      })
    });

    const result = await providerResponse.json();

    if (!providerResponse.ok) {
      return Response.json(
        { error: "Video provider rejected the request." },
        { status: 502 }
      );
    }

    return Response.json({
      success: true,
      video: result
    });

  } catch (error) {
    return Response.json(
      { error: "Video generation failed." },
      { status: 500 }
    );
  }
}
