import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
} as const;

const leadSchema = z.object({
  name: z.string().trim().min(2).max(80),
  mobile: z.string().trim().regex(/^\+91[6-9]\d{9}$/),
  email: z.string().trim().email().max(160),
  experience: z.enum(["Beginner", "Intermediate", "Advanced"]),
  horizon: z.enum(["1-3 years", "3-5 years", "More than 5 years"]),
  surplus: z.enum([
    "Rs. 1 - 5 Lac",
    "Rs. 5 - 10 Lac",
    "Rs. 10 - 15 Lac",
    "Rs. 15 - 25 Lac",
    "Rs. 25 - 50 Lac",
    "More than Rs. 50 Lac",
  ]),
  utm_source: z.string().max(120).optional().default(""),
  utm_medium: z.string().max(120).optional().default(""),
  utm_campaign: z.string().max(120).optional().default(""),
  page: z.string().max(200).optional().default(""),
  landing_url: z.string().max(1000).optional().default(""),
  attribution: z.record(z.string(), z.string().max(500)).optional().default({}),
});

const LEAD_SHEET_URL =
  "https://script.google.com/macros/s/AKfycbxMKJ3S2FX10YKCBx25Ivo41_DRK4pZSFOoI0KRdOlZ1KQbQknXRcypZ7_CRjJ3mw9zoA/exec";

async function sendToGoogleSheet(data: z.infer<typeof leadSchema>) {
  try {
    const res = await fetch(LEAD_SHEET_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
      redirect: "follow",
    });
    if (!res.ok) console.error("[sheet] non-ok", res.status, await res.text().catch(() => ""));
  } catch (err) {
    console.error("[sheet] error", err);
  }
}

// --- Zoho Webform (web-to-lead) submission ---
// Values come from the exact Zoho-generated Webform source (form webform329833000007712211). Do not modify.
const ZOHO_WEBFORM_ACTION = "https://crm.zoho.in/crm/WebToLeadForm";
const ZOHO_HIDDEN_FIELDS: Record<string, string> = {
  xnQsjsdp: "120e02dff7ed205a6a899b8723b64c7b28b9267de659dc68fa27279b397f713e",
  xmIwtLD:
    "e491107ce9ded986a4540ee99e39731730f32057ff03dcbfc64eac6d9ab6432a71b2cbffaf31dc580b8884e54d6de4cf",
  actionType: "TGVhZHM=",
  returnURL: "null",
  zc_gad: "",
  aG9uZXlwb3Q: "",
};


async function sendToZohoWebform(data: z.infer<typeof leadSchema>) {
  try {
    const parts = data.name.trim().split(/\s+/);
    const firstName = parts[0] ?? data.name.trim();
    const lastName = parts.length > 1 ? parts.slice(1).join(" ") : firstName;

    const descriptionLines: string[] = [];
    if (data.experience) descriptionLines.push(`Stock Market Familiarity: ${data.experience}`);
    if (data.horizon) descriptionLines.push(`Investment Horizon: ${data.horizon}`);
    if (data.surplus) descriptionLines.push(`Investment Surplus: ${data.surplus}`);

    const attr = data.attribution ?? {};
    const pick = (k: string) => {
      const v = attr[k];
      return v && v.trim() ? v.trim() : "";
    };
    const attributionLines: (string | null)[] = [
      "Source: Google Ads",
      pick("campaign_id") ? `Campaign ID: ${pick("campaign_id")}` : null,
      pick("adgroup_id") ? `Ad Group ID: ${pick("adgroup_id")}` : null,
      pick("ad_id") ? `Ad ID: ${pick("ad_id")}` : null,
      pick("gclid") ? `GCLID: ${pick("gclid")}` : null,
      pick("gbraid") ? `GBRAID: ${pick("gbraid")}` : null,
      pick("wbraid") ? `WBRAID: ${pick("wbraid")}` : null,
      pick("keyword") ? `Keyword: ${pick("keyword")}` : null,
      pick("matchtype") ? `Match Type: ${pick("matchtype")}` : null,
      pick("device") ? `Device: ${pick("device")}` : null,
      pick("network") ? `Network: ${pick("network")}` : null,
      pick("utm_source") || data.utm_source ? `UTM Source: ${pick("utm_source") || data.utm_source}` : null,
      pick("utm_medium") || data.utm_medium ? `UTM Medium: ${pick("utm_medium") || data.utm_medium}` : null,
      pick("utm_campaign") || data.utm_campaign ? `UTM Campaign: ${pick("utm_campaign") || data.utm_campaign}` : null,
      pick("utm_content") ? `UTM Content: ${pick("utm_content")}` : null,
      pick("utm_term") ? `UTM Term: ${pick("utm_term")}` : null,
      data.page ? `Page: ${data.page}` : null,
      data.landing_url ? `Landing URL: ${data.landing_url}` : null,
    ];
    const attributionString = attributionLines.filter((line): line is string => !!line).join("\n");

    const payload = new URLSearchParams();
    for (const [k, v] of Object.entries(ZOHO_HIDDEN_FIELDS)) payload.append(k, v);
    payload.append("First Name", firstName);
    payload.append("Last Name", lastName);
    payload.append("Mobile", data.mobile);
    payload.append("Email", data.email);
    payload.append("Description", descriptionLines.join("\n"));
    payload.append("LEADCF5", attributionString);
    // Ads click identifiers — optional, never a placeholder: empty when the visitor has none.
    // Field names verified from the saved Zoho webform source (webform329833000007712211).
    payload.append("LEADCF7", pick("gclid")); // Ads GCLID
    payload.append("LEADCF8", pick("gbraid")); // GBRAID
    payload.append("LEADCF9", pick("wbraid")); // WBRAID
    // Optional campaign fields verified from the supplied generated webform source.
    payload.append("LEADCF21", pick("campaign_id")); // Google Campaign Id
    payload.append("LEADCF20", pick("adgroup_id")); // Google Ad Group ID
    payload.append("LEADCF22", pick("ad_id")); // Google Ad ID
    payload.append("Lead Source", "Google Ads");


    const res = await fetch(ZOHO_WEBFORM_ACTION, {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
        Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
      },
      body: payload.toString(),
      redirect: "follow",
    });

    if (!res.ok) {
      const text = await res.text().catch(() => "");
      console.error("[zoho-webform] non-ok", res.status, text.slice(0, 500));
    } else {
      console.log("[zoho-webform] submitted", res.status);
    }
  } catch (err) {
    console.error("[zoho-webform] error", err);
  }
}

export const Route = createFileRoute("/api/public/lead")({
  server: {
    handlers: {
      OPTIONS: async () => new Response(null, { status: 204, headers: CORS }),
      POST: async ({ request }) => {
        let rawBody: unknown = undefined;
        try {
          rawBody = await request.json();
          const data = leadSchema.parse(rawBody);

          // Run Google Sheets and Zoho Webform in parallel; never let Zoho block Sheets or the user flow.
          await Promise.allSettled([sendToGoogleSheet(data), sendToZohoWebform(data)]);

          return new Response(JSON.stringify({ ok: true }), {
            status: 200,
            headers: { "Content-Type": "application/json", ...CORS },
          });
        } catch (err) {
          const message =
            err instanceof z.ZodError
              ? "Invalid input"
              : err instanceof Error
                ? err.message
                : "Unknown error";
          if (err instanceof z.ZodError) {
            // Loud logging: a mismatch between the quiz options and this schema
            // silently drops leads, so record the exact rejected values.
            console.error(
              "[lead] validation failed",
              JSON.stringify(err.issues),
              "payload:",
              JSON.stringify(rawBody),
            );
          } else {
            console.error("[lead] error", err);
          }
          return new Response(JSON.stringify({ ok: false, error: message }), {
            status: 400,
            headers: { "Content-Type": "application/json", ...CORS },
          });
        }
      },
    },
  },
});
