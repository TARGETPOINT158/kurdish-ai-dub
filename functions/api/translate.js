export async function onRequestPost({ request, env }) {
  try {
    const body = await request.json();
    const text = String(body.text || "").trim();
    const source = String(body.source || "auto");
    const target = String(body.target || "ckb");

    if (!text) {
      return Response.json({ error: "دەقی ڕەسەن بەتاڵە." }, { status: 400 });
    }

    if (text.length > 5000) {
      return Response.json({ error: "دەقەکە زۆر درێژە." }, { status: 413 });
    }

    if (!env.ZIMANOX_API_KEY) {
      return Response.json({ error: "Zimanox API Key دانەنراوە." }, { status: 500 });
    }

    if (source === target) {
      return Response.json({ translatedText: text });
    }

    const response = await fetch("https://api.zimanox.com/v1/translate", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${env.ZIMANOX_API_KEY}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ text, source, target })
    });

    const data = await response.json();

    if (!response.ok) {
      return Response.json({
        error: `Zimanox error ${response.status}: ${data.error || data.message || ""}`
      }, { status: response.status });
    }

    if (!data.translation) {
      return Response.json({ error: "وەرگێڕان بەتاڵە." }, { status: 502 });
    }

    return Response.json({
      translatedText: data.translation,
      provider: "Zimanox"
    });

  } catch (error) {
    return Response.json({
      error: "هەڵەی وەرگێڕان: " + String(error.message || error)
    }, { status: 500 });
  }
}
 
