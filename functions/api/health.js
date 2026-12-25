
export async function onRequestGet() {
  return Response.json({
    success: true,
    app: "PixVerse AI",
    status: "Backend is running",
    version: "1.0.0",
    features: [
      "AI Chat",
      "AI Image",
      "AI Video",
      "AI Voice",
      "AI Translation",
      "AI Story"
    ]
  });
}
