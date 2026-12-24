// Client-side lead delivery for the static (GitHub Pages) build.
// This is a line-for-line port of the former server route src/routes/api/public/lead.ts:
// same schema, same Google Sheet (Apps Script) endpoint, same Zoho Webform fields and values.
// Browsers cannot read cross-origin responses here (mode "no-cors"), exactly like the old
// server route never blocked the visitor on either service: both are fire-and-forget.
import { z } from "zod";

export const leadSchema = z.object({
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

export type LeadData = z.infer<typeof leadSchema>;

export const LEAD_SHEET_URL =
  "https://script.google.com/macros/s/AKfycbxMKJ3S2FX10YKCBx25Ivo41_DRK4pZSFOoI0KRdOlZ1KQbQknXRcypZ7_CRjJ3mw9zoA/exec";

// Values come from the exact Zoho-generated Webform source (form webform329833000007712211). Do not modify.
export const ZOHO_WEBFORM_ACTION = "https://crm.zoho.in/crm/WebToLeadForm";
const ZOHO_HIDDEN_FIELDS: Record<string, string> = {
  xnQsjsdp: "120e02dff7ed205a6a899b8723b64c7b28b9267de659dc68fa27279b397f713e",
  xmIwtLD:
    "e491107ce9ded986a4540ee99e39731730f32057ff03dcbfc64eac6d9ab6432a71b2cbffaf31dc580b8884e54d6de4cf",
  actionType: "TGVhZHM=",
  returnURL: "null",
  zc_gad: "",
  aG9uZXlwb3Q: "",
};

export function buildSheetBody(data: LeadData): string {
  return JSON.stringify(data);
}

export function buildZohoPayload(data: LeadData): URLSearchParams {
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
  payload.append("LEADCF7", pick("gclid")); // Ads GCLID
  payload.append("LEADCF8", pick("gbraid")); // GBRAID
  payload.append("LEADCF9", pick("wbraid")); // WBRAID
  payload.append("LEADCF21", pick("campaign_id")); // Google Campaign Id
  payload.append("LEADCF20", pick("adgroup_id")); // Google Ad Group ID
  payload.append("LEADCF22", pick("ad_id")); // Google Ad ID
  payload.append("Lead Source", "Google Ads");
  return payload;
}

/** Validates like the old server route, then sends to Sheets and Zoho in parallel. */
export async function submitLead(raw: unknown): Promise<{ ok: boolean; error?: string }> {
  const parsed = leadSchema.safeParse(raw);
  if (!parsed.success) {
    console.error("[lead] validation failed", JSON.stringify(parsed.error.issues), "payload:", JSON.stringify(raw));
    return { ok: false, error: "Invalid input" };
  }
  const data = parsed.data;
  await Promise.allSettled([
    fetch(LEAD_SHEET_URL, {
      method: "POST",
      mode: "no-cors",
      keepalive: true,
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: buildSheetBody(data),
    }).catch((err) => console.error("[sheet] error", err)),
    fetch(ZOHO_WEBFORM_ACTION, {
      method: "POST",
      mode: "no-cors",
      keepalive: true,
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: buildZohoPayload(data).toString(),
    }).catch((err) => console.error("[zoho-webform] error", err)),
  ]);
  return { ok: true };
}
