import { describe, it, expect, beforeEach } from "vitest";
import { captureAttribution } from "./lead-attribution";

// Minimal browser mock; mirrors the __root.tsx landing capture (URL -> sessionStorage `ads_*`).
const store = new Map<string, string>();
function setUrl(url: string) {
  const u = new URL(url);
  (globalThis as any).window = { location: { href: u.href, search: u.search, pathname: u.pathname } };
}
function landOn(url: string) {
  setUrl(url);
  const p = new URLSearchParams(new URL(url).search);
  for (const k of ["gclid", "gbraid", "wbraid", "campaign_id", "adgroup_id", "ad_id"]) {
    const v = p.get(k);
    if (v && v.trim()) store.set(`ads_${k}`, v.trim());
  }
}

beforeEach(() => {
  store.clear();
  (globalThis as any).sessionStorage = {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => void store.set(k, v),
  };
});

describe("optional Google Ads campaign identifiers", () => {
  it("captures all three IDs from the current URL", () => {
    setUrl("https://promo.finspurt.com/?campaign_id=123456789&adgroup_id=987654321&ad_id=456789123");
    expect(captureAttribution().attribution).toMatchObject({
      campaign_id: "123456789", adgroup_id: "987654321", ad_id: "456789123",
    });
  });

  it("leaves unavailable IDs absent", () => {
    setUrl("https://promo.finspurt.com/");
    expect(captureAttribution().attribution).toEqual({});
  });

  it("keeps partial IDs and ignores blank values", () => {
    setUrl("https://promo.finspurt.com/?campaign_id=123456789&adgroup_id=&ad_id=%20");
    expect(captureAttribution().attribution).toEqual({ campaign_id: "123456789" });
  });

  it("preserves IDs through refresh and navigation without overwriting with blanks", () => {
    landOn("https://promo.finspurt.com/?campaign_id=123456789&adgroup_id=987654321&ad_id=456789123");
    landOn("https://promo.finspurt.com/?campaign_id=&adgroup_id=&ad_id=");
    setUrl("https://promo.finspurt.com/thank-you");
    expect(captureAttribution().attribution).toMatchObject({
      campaign_id: "123456789", adgroup_id: "987654321", ad_id: "456789123",
    });
  });

  it("uses URL values without throwing when browser storage is unavailable", () => {
    (globalThis as any).sessionStorage = {
      getItem: () => { throw new Error("Storage unavailable"); },
    };
    setUrl("https://promo.finspurt.com/?campaign_id=123456789&adgroup_id=987654321&ad_id=456789123");
    expect(captureAttribution().attribution).toMatchObject({
      campaign_id: "123456789", adgroup_id: "987654321", ad_id: "456789123",
    });
    setUrl("https://promo.finspurt.com/");
    expect(captureAttribution().attribution).toEqual({});
  });
});

describe("Google Ads click identifiers", () => {
  it("gclid only", () => {
    landOn("https://promo.finspurt.com/?gclid=G1");
    expect(captureAttribution().attribution).toMatchObject({ gclid: "G1" });
    expect(captureAttribution().attribution.gbraid).toBeUndefined();
    expect(captureAttribution().attribution.wbraid).toBeUndefined();
  });
  it("gbraid only", () => {
    landOn("https://promo.finspurt.com/?gbraid=GB1");
    const a = captureAttribution().attribution;
    expect(a.gbraid).toBe("GB1");
    expect(a.gclid).toBeUndefined();
    expect(a.wbraid).toBeUndefined();
  });
  it("wbraid only", () => {
    landOn("https://promo.finspurt.com/?wbraid=WB1");
    const a = captureAttribution().attribution;
    expect(a.wbraid).toBe("WB1");
    expect(a.gclid).toBeUndefined();
    expect(a.gbraid).toBeUndefined();
  });
  it("persists after navigating to a page without query params", () => {
    landOn("https://promo.finspurt.com/?gclid=G2&gbraid=GB2&wbraid=WB2");
    setUrl("https://promo.finspurt.com/thank-you");
    expect(captureAttribution().attribution).toMatchObject({ gclid: "G2", gbraid: "GB2", wbraid: "WB2" });
  });
});
