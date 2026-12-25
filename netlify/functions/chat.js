
export default async (req, context) => {
  try {
    if (req.method !== "POST") {
      return new Response("Method Not Allowed", {
        status: 405
      });
    }

    const { message } = await req.json();

    if (!message || typeof message !== "string") {
      return Response.json(
        { error: "Message is required" },
        { status: 400 }
      );
    }

    return Response.json({
      success: false,
      error: "AI provider is not connected yet. Backend endpoint is ready."
    }, { status: 503 });

  } catch (error) {
    return Response.json(
      { error: "Server error" },
      { status: 500 }
    );
  }
};

export const config = {
  path: "/api/chat"
};
