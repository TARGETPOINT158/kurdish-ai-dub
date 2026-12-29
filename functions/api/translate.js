export async function onRequestPost({ request }) {
  try {
    const body = await request.json();

    const text = String(body.text || "").trim();
    const source = body.source || "ckb";
    const target = body.target || "en";

    if (!text) {
      return Response.json(
        { error: "دەقی ڕەسەن بەتاڵە." },
        { status: 400 }
      );
    }

    if (new TextEncoder().encode(text).length > 500) {
      return Response.json(
        { error: "دەقەکە زۆر درێژە؛ MyMemory سنووری ٥٠٠ بایت هەیە." },
        { status: 413 }
      );
    }

    const allowed = ["ckb", "en", "ar", "tr", "fa", "fr", "de", "es"];
    const from = source === "auto" ? "ckb" : source;

    if (!allowed.includes(from) || !allowed.includes(target)) {
      return Response.json(
        { error: "زمانی سەرچاوە یان ئامانج پشتگیری ناکرێت." },
        { status: 400 }
      );
    }

    if (from === target) {
      return Response.json({ translatedText: text });
    }

    const url = new URL("https://api.mymemory.translated.net/get");
    url.searchParams.set("q", text);
    url.searchParams.set("langpair", `${from}|${target}`);

    const response = await fetch(url.toString());
    const data = await response.json();

    if (!response.ok || data.responseStatus !== 200) {
      return Response.json(
        {
          error: "MyMemory وەرگێڕانی ئەنجام نەدا.",
          detail: data.responseDetails || `HTTP ${response.status}`
        },
        { status: 502 }
      );
    }

    const translatedText = data.responseData?.translatedText;

    if (!translatedText) {
      return Response.json(
        { error: "هیچ وەرگێڕانێک نەگەڕایەوە." },
        { status: 502 }
      );
    }

    return Response.json({ translatedText });

  } catch (error) {
    return Response.json(
      { error: "هەڵەی ناوخۆیی: " + error.message },
      { status: 500 }
    );
  }
}
