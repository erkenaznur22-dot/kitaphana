/* Небольшой ИИ-сервер для перевода слов (Cloudflare Workers, бесплатный тариф).
   1. Создайте Worker на dash.cloudflare.com и вставьте этот код.
   2. В настройках Worker добавьте секрет ANTHROPIC_API_KEY (ключ с console.anthropic.com)
      и переменную ALLOWED_ORIGIN = адрес вашего сайта, например https://USER.github.io
   3. Вставьте адрес Worker в js/config.js → AI_ENDPOINT. */
export default {
  async fetch(req, env) {
    const origin = env.ALLOWED_ORIGIN || "*";
    const cors = {
      "Access-Control-Allow-Origin": origin,
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
    };
    if (req.method === "OPTIONS") return new Response(null, { headers: cors });
    if (req.method !== "POST") return new Response("POST only", { status: 405, headers: cors });

    let prompt;
    try { ({ prompt } = await req.json()); } catch { prompt = null; }
    if (typeof prompt !== "string" || prompt.length > 4000)
      return new Response("bad request", { status: 400, headers: cors });

    const r = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-api-key": env.ANTHROPIC_API_KEY,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: "claude-haiku-5-5",
        max_tokens: 400,
        messages: [{ role: "user", content: prompt }],
      }),
    });
    if (!r.ok) return new Response("ai error", { status: r.status === 429 ? 429 : 502, headers: cors });
    const data = await r.json();
    const text = (data.content || []).map(c => c.text || "").join("");
    const m = text.match(/\{[\s\S]*\}/);
    let out;
    try { out = JSON.parse(m ? m[0] : text); } catch { out = { translation: "", meaning: text, note: "" }; }
    return new Response(JSON.stringify(out), { headers: { ...cors, "content-type": "application/json" } });
  },
};
