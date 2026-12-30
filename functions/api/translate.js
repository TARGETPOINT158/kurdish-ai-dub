export async function onRequestPost({ request }) {
  try {
    const body = await request.json();
    const text = String(body.text || "").trim();
    const source = String(body.source || "auto");
    const target = String(body.target || "ckb");

    if (!text) {
      return Response.json(
        { error: "دەقی ڕەسەن بەتاڵە." },
        { status: 400 }
      );
    }

    if (text.length > 5000) {
      return Response.json(
        { error: "دەقەکە زۆر درێژە." },
        { status: 413 }
      );
    }

    const allowed = [
      "auto", "hi", "ckb", "ku", "en",
      "ar", "tr", "fa", "fr", "de", "es"
    ];

    if (!allowed.includes(source) || !allowed.includes(target)) {
      return Response.json(
        { error: "زمانی هەڵبژێردراو پشتگیری ناکرێت." },
        { status: 400 }
      );
    }

    if (source === target) {
      return Response.json({ translatedText: text });
    }

    const url = new URL(
      "https://translate.googleapis.com/translate_a/single"
    );

    url.searchParams.set("client", "gtx");
    url.searchParams.set("sl", source);
    url.searchParams.set("tl", target);
    url.searchParams.set("dt", "t");
    url.searchParams.set("q", text);

    const response = await fetch(url.toString());

    if (!response.ok) {
      return Response.json(
        { error: "خزمەتگوزاری وەرگێڕان وەڵامی نەدا." },
        { status: 502 }
      );
    }

    const data = await response.json();

    const translatedText = Array.isArray(data?.[0])
      ? data[0]
          .map(part => Array.isArray(part) ? part[0] || "" : "")
          .join("")
          .trim()
      : "";

    if (!translatedText) {
      return Response.json(
        { error: "وەرگێڕان بەتاڵ گەڕایەوە." },
        { status: 502 }
      );
    }

    return Response.json({
      translatedText,
      provider: "Google Translate"
    });

  } catch (error) {
    return Response.json(
      { error: "هەڵەی وەرگێڕان: " + String(error.message || error) },
      { status: 500 }
    );
  }
}
