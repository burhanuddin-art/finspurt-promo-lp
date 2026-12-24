export type LeadAttribution = {
  utm_source: string;
  utm_medium: string;
  utm_campaign: string;
  page: string;
  landing_url: string;
  attribution: Record<string, string>;
};

export const LEAD_STORAGE_KEY = "lead_pending";
export const LEAD_USER_KEY = "lead_user";

/**
 * Captures the exact same UTM / Google Ads attribution payload the landing form
 * has always sent. Must stay byte-for-byte compatible with the Zoho + Sheets mapping.
 */
export function captureAttribution(): LeadAttribution {
  if (typeof window === "undefined") {
    return {
      utm_source: "",
      utm_medium: "",
      utm_campaign: "",
      page: "",
      landing_url: "",
      attribution: {},
    };
  }
  const p = new URLSearchParams(window.location.search);
  const attributionKeys = [
    "campaign_id",
    "adgroup_id",
    "ad_id",
    "gclid",
  "gbraid",
  "wbraid",
    "keyword",
    "matchtype",
    "device",
    "network",
    "utm_source",
    "utm_medium",
    "utm_campaign",
    "utm_content",
    "utm_term",
  ] as const;
  const attribution: Record<string, string> = {};
  for (const key of attributionKeys) {
    const fromUrl = p.get(key);
    let value = fromUrl && fromUrl.trim() ? fromUrl.trim() : "";
    if (!value) {
      try {
        value = sessionStorage.getItem(`ads_${key}`) ?? "";
      } catch {}
    }
    if (value) attribution[key] = value;
  }
  let landing_url = "";
  try {
    landing_url = sessionStorage.getItem("ads_landing_url") ?? "";
  } catch {}
  if (!landing_url) landing_url = window.location.href;
  return {
    utm_source: attribution.utm_source ?? "",
    utm_medium: attribution.utm_medium ?? "",
    utm_campaign: attribution.utm_campaign ?? "",
    page: window.location.pathname,
    landing_url,
    attribution,
  };
}

export type PendingLead = {
  name: string;
  mobile: string;
  email: string;
} & LeadAttribution;
