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

function validEmail(value: string) {
  return value.length <= 254 && /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(value);
}

export default {
  fetch: withSupabase({ auth: ["publishable", "secret"] }, async (request, context) => {
    if (request.method === "OPTIONS") return preflightResponse(request);
    if (!isOriginAllowed(request)) return jsonResponse(request, { error: "Origin is not allowed." }, 403);
    if (request.method !== "POST") return jsonResponse(request, { error: "Use POST to send a message." }, 405);

    const body = await readJson(request, 8192);
    if (!isRecord(body)) return jsonResponse(request, { error: "The request body must be valid JSON." }, 400);
    const name = typeof body.name === "string" ? body.name.trim() : "";
    const email = typeof body.email === "string" ? body.email.trim() : "";
    const subject = typeof body.subject === "string" ? body.subject.trim() : "";
    const message = typeof body.message === "string" ? body.message.trim() : "";
    const website = typeof body.website === "string" ? body.website.trim() : "";

    if (website) return jsonResponse(request, { error: "Invalid contact request." }, 400);
    if (name.length < 2 || name.length > 80 ||
        !validEmail(email) ||
        subject.length < 3 || subject.length > 120 || /[\r\n]/.test(subject) ||
        message.length < 10 || message.length > 3000) {
      return jsonResponse(request, { error: "Check the name, email, subject, and message lengths." }, 400);
    }

    const apiKey = Deno.env.get("RESEND_API_KEY");
    const destination = Deno.env.get("CONTACT_TO");
    const sender = Deno.env.get("CONTACT_FROM");
    if (!apiKey || !destination || !sender) {
      return jsonResponse(request, { error: "Email delivery is not configured on the server." }, 503);
    }

    const fingerprint = await clientFingerprint(request);
    if (!fingerprint) return jsonResponse(request, { error: "The server could not apply its rate limit." }, 503);
    const limit = await context.supabaseAdmin.rpc("consume_api_rate_limit", {
      p_endpoint: "atoma-contact",
      p_client_hash: fingerprint,
      p_max_requests: 3,
      p_window_seconds: 3600,
    });
    if (limit.error) {
      console.error("Contact rate-limit check failed:", limit.error.message);
      return jsonResponse(request, { error: "Contact delivery is temporarily unavailable." }, 503);
    }
    if (limit.data !== true) return jsonResponse(request, { error: "Too many messages. Please try again later." }, 429);

    let response: Response;
    try {
      response = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
        signal: AbortSignal.timeout(10000),
        body: JSON.stringify({
          from: sender,
          to: [destination],
          reply_to: email,
          subject: `ATOMA contact: ${subject}`,
          text: `Name: ${name}\nEmail: ${email}\n\n${message}`,
        }),
      });
    } catch (error) {
      console.error("Contact email provider request failed:", error);
      return jsonResponse(request, { error: "The email provider could not be reached." }, 502);
    }

    if (!response.ok) {
      console.error("Contact email provider rejected a message:", response.status, await response.text());
      return jsonResponse(request, { error: "The email provider rejected the message." }, 502);
    }
    return jsonResponse(request, { sent: true });
  }),
};
