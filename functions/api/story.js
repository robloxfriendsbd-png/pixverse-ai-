
export async function onRequestPost({ request, env }) {
  try {
    if (!env.AI) {
      return Response.json(
        { error: "AI binding is not configured." },
        { status: 503 }
      );
    }

    const body = await request.json();
    const idea = typeof body.idea === "string"
      ? body.idea.trim()
      : "";

    const genre = typeof body.genre === "string"
      ? body.genre.trim()
      : "Adventure";

    if (!idea) {
      return Response.json(
        { error: "Please enter a story idea." },
        { status: 400 }
      );
    }

    if (idea.length > 2000) {
      return Response.json(
        { error: "Story idea is too long." },
        { status: 400 }
      );
    }

    const result = await env.AI.run(
      "@cf/meta/llama-3.1-8b-instruct",
      {
        messages: [
          {
            role: "system",
            content: "You are PixVerse Story AI. Create original, engaging stories with characters, dialogue, scenes and a satisfying ending. Follow the requested genre."
          },
          {
            role: "user",
            content: `Genre: ${genre}\nStory idea: ${idea}\nWrite the story in a clear, engaging format.`
          }
        ],
        max_tokens: 2500
      }
    );

    return Response.json({
      success: true,
      story: result.response || ""
    });

  } catch (error) {
    return Response.json(
      { error: "Story generation failed." },
      { status: 500 }
    );
  }
}
