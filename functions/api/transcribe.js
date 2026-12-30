export async function onRequestPost({ request, env }) {
  try {
    if (!env.ELEVENLABS_API_KEY) {
      return Response.json({ error: "API Key دانەنراوە." }, { status: 503 });
    }

    const form = await request.formData();
    const file = form.get("file");
    const language = String(form.get("language") || "auto");

    if (!(file instanceof File)) {
      return Response.json({ error: "تکایە ڤیدیۆ هەڵبژێرە." }, { status: 400 });
    }

    if (file.size > 75 * 1024 * 1024) {
      return Response.json({ error: "قەبارەی ڤیدیۆ دەبێت کەمتر لە 75MB بێت." }, { status: 413 });
    }

    const data = new FormData();
    data.append("file", file, file.name || "video.mp4");
    data.append("model_id", "scribe_v2");
    data.append("diarize", "true");

    if (language !== "auto") {
      data.append("language_code", language);
    }

    const response = await fetch(
      "https://api.elevenlabs.io/v1/speech-to-text",
      {
        method: "POST",
        headers: { "xi-api-key": env.ELEVENLABS_API_KEY },
        body: data
      }
    );

    const result = await response.json();

    if (!response.ok) {
      return Response.json({
        error: result.detail || "ناسینەوەی دەنگ سەرکەوتوو نەبوو."
      }, { status: response.status });
    }

    return Response.json({
      text: result.text || "",
      language_code: result.language_code || "",
      words: result.words || []
    });

  } catch (error) {
    return Response.json({
      error: String(error.message || error)
    }, { status: 500 });
  }
}
