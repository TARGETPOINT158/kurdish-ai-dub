export async function onRequestPost({ request, env }) {
  try {
    if (!env.ELEVENLABS_API_KEY) {
      return Response.json({ error: "API Key دانەنراوە." }, { status: 503 });
    }

    const body = await request.json();
    const text = typeof body.text === "string" ? body.text.trim() : "";
    const voiceId = env.ELEVENLABS_VOICE_ID;

    if (!text) {
      return Response.json({ error: "دەق بەتاڵە." }, { status: 400 });
    }

    if (!voiceId) {
      return Response.json({ error: "Voice ID دانەنراوە." }, { status: 503 });
    }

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
          model_id: "eleven_v4",
          language_code: "ckb",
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
      return Response.json(
        { error: "هەڵە لە دروستکردنی دەنگ.", detail: detail.slice(0, 1000) },
        { status: upstream.status }
      );
    }

    return new Response(upstream.body, {
      headers: {
        "Content-Type": "audio/mpeg",
        "Cache-Control": "no-store"
      }
    });
  } catch (error) {
    return Response.json(
      { error: String(error.message || error) },
      { status: 500 }
    );
  }
}
