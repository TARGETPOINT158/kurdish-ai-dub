export async function onRequestPost({ request }) {
  try {
    const body = await request.json();
    const text = (body.text || "").trim();
    const target = body.target || "ku";

    if (!text) {
      return Response.json({ error: "دەق بەتاڵە" }, { status: 400 });
    }

    const languages = {
      ku: "ckb",
      en: "en",
      ar: "ar",
      tr: "tr",
      fa: "fa",
      fr: "fr",
      de: "de",
      es: "es"
    };

    const lang = languages[target];
    if (!lang) {
      return Response.json({ error: "زمانی داواکراو پشتگیری ناکرێت" }, { status: 400 });
    }

    const url = new URL("https://api.mymemory.translated.net/get");
    url.searchParams.set("q", text);
    url.searchParams.set("langpair", `ckb|${lang}`);

    const response = await fetch(url);
    const data = await response.json();

    if (!response.ok || data.responseStatus !== 200) {
      return Response.json({ error: "وەرگێڕان سەرکەوتوو نەبوو" }, { status: 502 });
    }

    return Response.json({
      translatedText: data.responseData.translatedText
    });
  } catch {
    return Response.json({ error: "هەڵە لە وەرگێڕان" }, { status: 500 });
  }
}
