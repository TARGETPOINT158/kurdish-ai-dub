export async function onRequestPost({ request, env }) {
  try {
    if (!env.ELEVENLABS_API_KEY) {
      return Response.json({ error: "ELEVENLABS_API_KEY is not configured in Cloudflare Pages settings." }, { status: 503 });
    }

    const body = await request.json();
    const text = typeof body.text === "string" ? body.text.trim() : "";
    const voiceId = typeof body.voice_id === "string" && body.voice_id.trim()
      ? body.voice_id.trim()
      : env.ELEVENLABS_VOICE_ID;

    if (!text) return Response.json({ error: "Please provide text to speak." }, { status: 400 });
    if (text.length > 5000) return Response.json({ error: "Text is too long. Maximum is 5000 characters per request." }, { status: 413 });
    if (!voiceId) return Response.json({ error: "ELEVENLABS_VOICE_ID is not configured." }, { status: 503 });

    const upstream = await fetch(
      `https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(voiceId)}?output_format=mp3_44100_128`,
      {
        method: "POST",
        headers: {
          "xi-api-key": env.ELEVENLABS_API_KEY,
          "Content-Type": "application/json",
          "Accept": "audio/mpeg"
        },
        body: JSON.stringify({
          text,
          model_id: "eleven_multilingual_v2",
          voice_settings: {
            stability: 0.5,
            similarity_boost: 0.75,
            style: 0.2,
            use_speaker_boost: true
          }
        })
      }
    );

    if (!upstream.ok) {
      const detail = await upstream.text();
      return Response.json({ error: "ElevenLabs request failed.", detail: detail.slice(0, 1200) }, { status: upstream.status });
    }

    return new Response(upstream.body, {
      status: 200,
      headers: {
        "Content-Type": "audio/mpeg",
        "Cache-Control": "no-store",
        "Content-Disposition": "inline; filename=kurdi-dub.mp3"
      }
    });
  } catch (error) {
    return Response.json({ error: "Server error while generating speech." }, { status: 500 });
  }
}
