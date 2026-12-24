import { describe, it, expect, vi, beforeEach } from "vitest";
import { Route } from "./lead";

// Captures every outgoing request body instead of hitting Zoho / Google Sheets.
const calls: { url: string; body: string }[] = [];
beforeEach(() => {
  calls.length = 0;
  vi.stubGlobal(
    "fetch",
    vi.fn(async (url: any, init: any) => {
      calls.push({ url: String(url), body: String(init?.body ?? "") });
      return new Response("ok", { status: 200 });
    }),
  );
});

async function postLead(attribution: Record<string, string>) {
  const handlers = (Route.options as any).server.handlers;
  const req = new Request("http://localhost/api/public/lead", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      name: "Payload Check",
      mobile: "+919876543210",
      email: "payload.check@example.com",
      experience: "Beginner",
      horizon: "3-5 years",
      surplus: "Rs. 1 - 5 Lac",
      utm_source: "",
      utm_medium: "",
      utm_campaign: "",
      page: "/thank-you",
      landing_url: "https://promo.finspurt.com/",
      attribution,
    }),
  });
  const res = await handlers.POST({ request: req });
  expect(res.status).toBe(200);
  const zoho = calls.find((c) => c.url.includes("WebToLeadForm"));
  expect(zoho).toBeDefined();
  if (!zoho) throw new Error("Expected a mocked Zoho request");
  return new URLSearchParams(zoho.body);
}

describe("Zoho WebToLead payload mapping", () => {
  it("maps campaign IDs to verified dedicated fields and retains attribution text", async () => {
    const p = await postLead({ campaign_id: "123456789", adgroup_id: "987654321", ad_id: "456789123" });
    expect(p.get("LEADCF21")).toBe("123456789");
    expect(p.get("LEADCF20")).toBe("987654321");
    expect(p.get("LEADCF22")).toBe("456789123");
    const text = p.get("LEADCF5") ?? "";
    expect(text).toContain("Campaign ID: 123456789");
    expect(text).toContain("Ad Group ID: 987654321");
    expect(text).toContain("Ad ID: 456789123");
    expect(p.get("Lead Source")).toBe("Google Ads");
    expect(calls).toHaveLength(2);
  });

  it("submits normally with no campaign IDs", async () => {
    const p = await postLead({});
    expect(p.get("LEADCF21")).toBe("");
    expect(p.get("LEADCF20")).toBe("");
    expect(p.get("LEADCF22")).toBe("");
    expect(p.get("LEADCF5")).not.toContain("Campaign ID:");
    expect(p.get("LEADCF5")).not.toContain("Ad Group ID:");
    expect(p.get("LEADCF5")).not.toContain("Ad ID:");
    expect(p.get("Mobile")).toBe("+919876543210");
    expect(p.get("Email")).toBe("payload.check@example.com");
    expect(calls).toHaveLength(2);
  });

  it("submits partial campaign IDs without placeholders", async () => {
    const p = await postLead({ adgroup_id: "987654321" });
    expect(p.get("LEADCF21")).toBe("");
    expect(p.get("LEADCF20")).toBe("987654321");
    expect(p.get("LEADCF22")).toBe("");
    expect(p.get("LEADCF5")).toContain("Ad Group ID: 987654321");
    expect(p.get("LEADCF5")).not.toContain("Campaign ID:");
    expect(p.get("LEADCF5")).not.toContain("\nAd ID:");
    expect(calls).toHaveLength(2);
  });

  it("maps gclid -> LEADCF7, gbraid -> LEADCF8, wbraid -> LEADCF9, attribution -> LEADCF5", async () => {
    const p = await postLead({ gclid: "G123", gbraid: "GB123", wbraid: "WB123" });
    expect(p.get("LEADCF7")).toBe("G123");
    expect(p.get("LEADCF8")).toBe("GB123");
    expect(p.get("LEADCF9")).toBe("WB123");
    const cf5 = p.get("LEADCF5") ?? "";
    expect(cf5).toContain("GCLID: G123");
    expect(cf5).toContain("GBRAID: GB123");
    expect(cf5).toContain("WBRAID: WB123");
    expect(p.get("Lead Source")).toBe("Google Ads");
  });

  it("sends empty LEADCF7/8/9 when no click identifiers exist (never a placeholder)", async () => {
    const p = await postLead({});
    expect(p.get("LEADCF7")).toBe("");
    expect(p.get("LEADCF8")).toBe("");
    expect(p.get("LEADCF9")).toBe("");
  });

  it("gbraid-only lead fills LEADCF8 and leaves LEADCF7/LEADCF9 empty", async () => {
    const p = await postLead({ gbraid: "GBONLY" });
    expect(p.get("LEADCF8")).toBe("GBONLY");
    expect(p.get("LEADCF7")).toBe("");
    expect(p.get("LEADCF9")).toBe("");
  });

  it("wbraid-only lead fills LEADCF9 and leaves LEADCF7/LEADCF8 empty", async () => {
    const p = await postLead({ wbraid: "WBONLY" });
    expect(p.get("LEADCF9")).toBe("WBONLY");
    expect(p.get("LEADCF7")).toBe("");
    expect(p.get("LEADCF8")).toBe("");
  });
});
