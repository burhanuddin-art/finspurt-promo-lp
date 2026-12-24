// Parity test: the new in-page sender must send exactly what the old Lovable server route sent.
import { describe, it, expect, vi, beforeEach } from "vitest";
import { Route } from "../routes/api/public/lead";
import { submitLead } from "./lead-submit";

type Call = { url: string; body: string; init: any };
const calls: Call[] = [];
beforeEach(() => {
  calls.length = 0;
  vi.stubGlobal("fetch", vi.fn(async (url: any, init: any) => {
    calls.push({ url: String(url), body: String(init?.body ?? ""), init });
    return new Response("ok", { status: 200 });
  }));
});

const FULL = {
  campaign_id: "23456789012", adgroup_id: "190000000001", ad_id: "770000000001",
  gclid: "Cj0KCQiA_test-GCLID_123", gbraid: "0AAAAA_gbraid", wbraid: "CkKQ_wbraid",
  keyword: "stock advisory", matchtype: "p", device: "m", network: "x",
  utm_source: "google", utm_medium: "cpc", utm_campaign: "DG_India_ES_06.08.2026(NewCreatives)",
  utm_content: "bull", utm_term: "long term stocks",
};
const cases: Record<string, any> = {
  "all ids + utms": FULL,
  "gclid only": { gclid: "Cj0KCQ_only" },
  "meta-style utms": { utm_source: "facebook", utm_medium: "paid_social", utm_campaign: "F20 Meta", utm_content: "ad 1" },
  "no attribution": {},
  "unicode + spaces": { utm_campaign: "  Fortune 20 – Diwali ₹ ", keyword: "शेयर सलाह" },
};

function pendingPayload(attr: Record<string, string>, name = "Ravi Kumar Sharma") {
  // exactly what thank-you.tsx builds: ...attribution spread + source + ts
  return {
    name, mobile: "+919876543210", email: "ravi.test@example.com",
    experience: "Intermediate", horizon: "3-5 years", surplus: "Rs. 5 - 10 Lac",
    utm_source: attr.utm_source ?? "", utm_medium: attr.utm_medium ?? "", utm_campaign: attr.utm_campaign ?? "",
    page: "/", landing_url: "https://promo.finspurt.com/?" + new URLSearchParams(attr).toString(),
    attribution: attr, source: "Fortune 20 Landing", ts: "2026-12-24T03:00:00.000Z",
  };
}

async function viaOld(payload: any) {
  const req = new Request("http://x/api/public/lead", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
  await (Route.options as any).server.handlers.POST({ request: req });
  const out = calls.splice(0);
  return { sheet: out.find((c) => c.url.includes("script.google.com"))!, zoho: out.find((c) => c.url.includes("WebToLeadForm"))! };
}
async function viaNew(payload: any) {
  await submitLead(JSON.parse(JSON.stringify(payload)));
  const out = calls.splice(0);
  return { sheet: out.find((c) => c.url.includes("script.google.com"))!, zoho: out.find((c) => c.url.includes("WebToLeadForm"))! };
}

describe("new sender == old Lovable server route", () => {
  for (const [label, attr] of Object.entries(cases)) {
    it(label, async () => {
      for (const name of ["Ravi Kumar Sharma", "Priya"]) {
        const p = pendingPayload(attr, name);
        const a = await viaOld(p); const b = await viaNew(p);
        expect(b.sheet.url).toBe(a.sheet.url);
        expect(JSON.parse(b.sheet.body)).toEqual(JSON.parse(a.sheet.body));
        expect(b.sheet.body).toBe(a.sheet.body);
        expect(b.zoho.url).toBe(a.zoho.url);
        expect([...new URLSearchParams(b.zoho.body)]).toEqual([...new URLSearchParams(a.zoho.body)]);
        expect(b.zoho.body).toBe(a.zoho.body);
      }
    });
  }
  it("rejects the same invalid leads", async () => {
    const bad = { ...pendingPayload({}), mobile: "12345" };
    expect((await submitLead(bad)).ok).toBe(false);
    expect(calls).toHaveLength(0);
  });
});
