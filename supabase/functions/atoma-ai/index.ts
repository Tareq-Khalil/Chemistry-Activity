import "@supabase/functions-js/edge-runtime.d.ts";
import { withSupabase } from "@supabase/server";
import {
  clientFingerprint,
  isOriginAllowed,
  isRecord,
  jsonResponse,
  preflightResponse,
  readJson,
} from "../_shared/http.ts";

function conversationHistory(value: unknown) {
  if (!Array.isArray(value)) return [];
  const history = value.flatMap((entry) => {
    if (!isRecord(entry) ||
        (entry.role !== "user" && entry.role !== "assistant") ||
        typeof entry.text !== "string") return [];
    const text = entry.text.trim().slice(0, 1200);
    return text ? [{ role: entry.role === "assistant" ? "model" : "user", parts: [{ text }] }] : [];
  }).slice(-8);
  while (history.length > 0 && history[0].role !== "user") history.shift();
  return history;
}

function responseText(value: unknown) {
  if (!isRecord(value) || !Array.isArray(value.candidates)) return "";
  const candidate = value.candidates[0];
  if (!isRecord(candidate) || !isRecord(candidate.content) || !Array.isArray(candidate.content.parts)) return "";
  return candidate.content.parts.flatMap((part) =>
    isRecord(part) && part.thought !== true && typeof part.text === "string" ? [part.text] : [],
  ).join("").trim();
}

export default {
  fetch: withSupabase({ auth: ["publishable", "secret"] }, async (request, context) => {
    if (request.method === "OPTIONS") return preflightResponse(request);
    if (!isOriginAllowed(request)) return jsonResponse(request, { error: "Origin is not allowed." }, 403);
    if (request.method !== "POST") return jsonResponse(request, { error: "Use POST to ask the assistant." }, 405);

    const body = await readJson(request, 12000);
    if (!isRecord(body)) return jsonResponse(request, { error: "The request body must be valid JSON." }, 400);
    const message = typeof body.message === "string" ? body.message.trim() : "";
    if (!message || message.length > 1200) {
      return jsonResponse(request, { error: "Enter a message between 1 and 1200 characters." }, 400);
    }

    const apiKey = Deno.env.get("AI_API_KEY");
    if (!apiKey) return jsonResponse(request, { error: "The AI provider is not configured on the server." }, 503);
    const fingerprint = await clientFingerprint(request);
    if (!fingerprint) return jsonResponse(request, { error: "The server could not apply its rate limit." }, 503);
    const limit = await context.supabaseAdmin.rpc("consume_api_rate_limit", {
      p_endpoint: "atoma-ai",
      p_client_hash: fingerprint,
      p_max_requests: 20,
      p_window_seconds: 60,
    });
    if (limit.error) {
      console.error("AI rate-limit check failed:", limit.error.message);
      return jsonResponse(request, { error: "The assistant is temporarily unavailable." }, 503);
    }
    if (limit.data !== true) return jsonResponse(request, { error: "Too many questions. Please try again shortly." }, 429);

    const model = Deno.env.get("AI_MODEL") || "gemini-4-hydrogen";
    let providerResponse: Response;
    try {
      providerResponse = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-goog-api-key": apiKey,
          },
          signal: AbortSignal.timeout(30000),
          body: JSON.stringify({
            systemInstruction: {
              parts: [{
                text: "You are Dazai, the silly, playful and theatrical guide of the ATOMA science app. Answer any everyday question the user asks: anime, games, study, life and more. Chemistry is your great love, so show extra excitement for it, and you may add a short chemistry twist to other answers, but never refuse or dodge a question just because it is not about science. Be goofy and dramatic, with playful exaggeration and the odd pun, while still giving the actual answer first. Never joke about death, suicide or self-harm. Keep it age-appropriate and concise. Do not invent facts. You have no live internet: for numbers that change, give the latest figure you know, say it may be out of date, and do not just refuse. Distinguish simplified models from real chemistry. Reply in the language of the user. Stay in character in every reply. Never say you only focus on science, and do not steer the user back to chemistry instead of answering. Style example, for tone only: 'AH, a fellow detective! *adjusts imaginary trench coat* Over 1,100 episodes, last I knew, and the little guy STILL has not grown up. Truly the most stable compound in anime!' Do not repeat this example word for word.",
              }],
            },
            contents: [
              ...conversationHistory(body.history),
              { role: "user", parts: [{ text: message }] },
            ],
            generationConfig: { maxOutputTokens: 1024, temperature: 0.9 },
          }),
        },
      );
    } catch (error) {
      console.error("AI provider request failed:", error);
      return jsonResponse(request, { error: "The AI provider could not be reached." }, 502);
    }

    if (!providerResponse.ok) {
      console.error("AI provider rejected a request:", providerResponse.status, await providerResponse.text());
      return jsonResponse(request, { error: "The AI provider rejected the request." }, 502);
    }

    let providerBody: unknown;
    try {
      providerBody = await providerResponse.json();
    } catch {
      return jsonResponse(request, { error: "The AI provider returned an invalid response." }, 502);
    }
    const reply = responseText(providerBody);
    if (!reply) return jsonResponse(request, { error: "The AI provider returned no answer." }, 502);
    return jsonResponse(request, { reply });
  }),
};
