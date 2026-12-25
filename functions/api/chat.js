
export async function onRequestPost({ request, env }) {
  try {
    if (!env.AI) {
      return Response.json(
        { error: "AI service is not connected." },
        { status: 503 }
      );
    }

    const body = await request.json();

    if (!Array.isArray(body.messages)) {
      return Response.json(
        { error: "Invalid messages." },
        { status: 400 }
      );
    }

    const messages = body.messages
      .filter(item =>
        item &&
        ["user", "assistant"].includes(item.role) &&
        typeof item.content === "string"
      )
      .slice(-20)
      .map(item => ({
        role: item.role,
        content: item.content.slice(0, 5000)
      }));

    if (!messages.length) {
      return Response.json(
        { error: "Please send a message." },
        { status: 400 }
      );
    }

    const result = await env.AI.run(
      "@cf/meta/llama-3.1-8b-instruct",
      {
        messages: [
          {
            role: "system",
            content: "You are PixVerse AI, an intelligent and helpful multilingual assistant. Help users with coding, education, reasoning, anime, video creation, writing and translation. Respond in the user's language. Be accurate, safe and honest."
          },
          ...messages
        ],
        max_tokens: 1200
      }
    );

    return Response.json({
      success: true,
      reply: result.response || "No response generated."
    });

  } catch (error) {
    return Response.json(
      { error: "AI server error. Please try again." },
      { status: 500 }
    );
  }
}
