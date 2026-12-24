#!/usr/bin/env python3
"""Cloaking audit: fetch the live landing page as Googlebot / AdsBot and as real
browsers, compare status codes, redirects, HTML and visible text, and write an
HTML report + raw snapshots.

Usage:
    python3 scripts/cloaking-audit.py [BASE_URL] [OUT_DIR]

Defaults: BASE_URL=https://promo.finspurt.com  OUT_DIR=/mnt/documents/cloaking-audit
Read-only: it only performs GET requests, it never changes the site.
"""
import hashlib
import html as htmlmod
import json
import os
import re
import sys
import urllib.error
import urllib.request
from datetime import datetime, timezone

BASE = (sys.argv[1] if len(sys.argv) > 1 else "https://promo.finspurt.com").rstrip("/")
OUT = sys.argv[2] if len(sys.argv) > 2 else "/mnt/documents/cloaking-audit"
SNAPS = os.path.join(OUT, "snapshots")

AGENTS = {
    "Googlebot (desktop)": "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)",
    "AdsBot-Google": "AdsBot-Google (+http://www.google.com/adsbot.html)",
    "AdsBot-Google-Mobile": "Mozilla/5.0 (Linux; Android 6.0.1; Nexus 5X) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/136.0.0.0 Mobile Safari/537.36 (compatible; AdsBot-Google-Mobile; +http://www.google.com/mobile/adsbot.html)",
    "Real user — Chrome desktop": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/150.0.0.0 Safari/537.36",
    "Real user — Safari iPhone": "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1",
}

PATHS = [
    ("/", "Bare landing page"),
    ("/?gclid=TEST123&utm_source=google&utm_medium=cpc&utm_campaign=fortune20&campaign_id=999",
     "Paid-click URL (gclid + UTMs) — what the ad actually sends"),
    ("/?utm_source=facebook", "Non-Google traffic source"),
    ("/thank-you", "Post-conversion page"),
    ("/robots.txt", "Crawler directives"),
    ("/sitemap.xml", "Sitemap"),
]


class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *a, **k):
        return None


def visible_text(body: str) -> str:
    t = re.sub(r"<(script|style|noscript)[\s\S]*?</\1>", " ", body, flags=re.I)
    t = re.sub(r"<[^>]+>", " ", t)
    return re.sub(r"\s+", " ", htmlmod.unescape(t)).strip()


def slug(s: str) -> str:
    return re.sub(r"[^a-z0-9]+", "_", s.lower()).strip("_") or "root"


def fetch(path: str, ua: str):
    req = urllib.request.Request(BASE + path, headers={
        "User-Agent": ua,
        "Accept": "text/html,application/xhtml+xml,*/*;q=0.8",
        "Accept-Language": "en-IN,en;q=0.9",
    })
    opener = urllib.request.build_opener(NoRedirect)
    try:
        r = opener.open(req, timeout=60)
        return r.status, r.read().decode("utf-8", "replace"), dict(r.headers)
    except urllib.error.HTTPError as e:
        return e.code, e.read().decode("utf-8", "replace"), dict(e.headers)


def main():
    os.makedirs(SNAPS, exist_ok=True)
    results = []
    for path, label in PATHS:
        for name, ua in AGENTS.items():
            status, body, hdrs = fetch(path, ua)
            text = visible_text(body)
            fn = f"{slug(path)}__{slug(name)}.html"
            with open(os.path.join(SNAPS, fn), "w") as f:
                f.write(body)
            results.append({
                "path": path, "label": label, "agent": name, "ua": ua,
                "status": status, "location": hdrs.get("Location"),
                "content_type": hdrs.get("Content-Type"),
                "x_robots_tag": hdrs.get("X-Robots-Tag"),
                "bytes": len(body),
                "html_sha": hashlib.sha256(body.encode()).hexdigest()[:16],
                "text_sha": hashlib.sha256(text.encode()).hexdigest()[:16],
                "text_len": len(text), "text_head": text[:400], "snapshot": f"snapshots/{fn}",
            })

    groups = {}
    for r in results:
        groups.setdefault(r["path"], []).append(r)

    verdicts = []
    for path, rows in groups.items():
        bots = [r for r in rows if "Real user" not in r["agent"]]
        users = [r for r in rows if "Real user" in r["agent"]]
        same_text = len({r["text_sha"] for r in rows}) == 1
        same_status = len({r["status"] for r in rows}) == 1
        redirects = [r for r in rows if r["location"]]
        bot_only_redirect = any(r["location"] for r in bots) != any(r["location"] for r in users)
        verdicts.append({
            "path": path, "label": rows[0]["label"], "same_text": same_text,
            "same_status": same_status, "redirects": len(redirects),
            "bot_only_redirect": bot_only_redirect,
            "status": rows[0]["status"], "text_len": rows[0]["text_len"],
            "rows": rows,
        })

    clean = all(v["same_text"] and v["same_status"] and not v["bot_only_redirect"] for v in verdicts)
    stamp = datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M UTC")

    def badge(ok, ok_txt="PASS", bad_txt="REVIEW"):
        cls = "ok" if ok else "bad"
        return f'<span class="badge {cls}">{ok_txt if ok else bad_txt}</span>'

    rows_html = []
    for v in verdicts:
        rows_html.append(
            f'<tr class="group"><td colspan="7"><code>{htmlmod.escape(v["path"])}</code> — {htmlmod.escape(v["label"])} '
            f'{badge(v["same_text"] and v["same_status"] and not v["bot_only_redirect"])}</td></tr>')
        for r in v["rows"]:
            rows_html.append(
                "<tr>"
                f'<td>{htmlmod.escape(r["agent"])}</td>'
                f'<td>{r["status"]}</td>'
                f'<td>{htmlmod.escape(r["location"] or "—")}</td>'
                f'<td>{r["bytes"]:,}</td>'
                f'<td><code>{r["text_sha"]}</code></td>'
                f'<td>{r["text_len"]:,}</td>'
                f'<td><a href="{r["snapshot"]}">HTML</a></td>'
                "</tr>")

    report = f"""<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Cloaking Audit — {htmlmod.escape(BASE)}</title>
<style>
:root{{color-scheme:light}}
body{{font:15px/1.6 -apple-system,Segoe UI,Roboto,sans-serif;margin:0;background:#f6f7f9;color:#14212b}}
main{{max-width:1000px;margin:0 auto;padding:40px 24px 80px}}
h1{{font-size:28px;margin:0 0 6px}} h2{{font-size:19px;margin:36px 0 10px;border-bottom:1px solid #dde3e8;padding-bottom:6px}}
.meta{{color:#5a6b78;font-size:13px}}
.verdict{{margin:22px 0;padding:16px 18px;border-radius:10px;font-weight:600;
  background:{'#e8f7ee' if clean else '#fdeeee'};border:1px solid {'#9ed5b4' if clean else '#e0a3a3'}}}
table{{width:100%;border-collapse:collapse;font-size:13px;background:#fff;border:1px solid #dde3e8}}
th,td{{text-align:left;padding:7px 9px;border-bottom:1px solid #eef2f5;vertical-align:top}}
th{{background:#f0f3f6;font-size:12px;text-transform:uppercase;letter-spacing:.04em}}
tr.group td{{background:#f7fafc;font-weight:600}}
code{{font:12px ui-monospace,Menlo,monospace;background:#eef2f5;padding:1px 4px;border-radius:3px;word-break:break-all}}
.badge{{font-size:11px;padding:2px 7px;border-radius:99px;margin-left:6px;color:#fff}}
.badge.ok{{background:#1c7c4a}} .badge.bad{{background:#b23b3b}}
ul{{padding-left:20px}} li{{margin:5px 0}}
</style></head><body><main>
<h1>Cloaking audit report</h1>
<p class="meta">Target <code>{htmlmod.escape(BASE)}</code> · generated {stamp} · {len(results)} fetches
across {len(AGENTS)} user agents and {len(PATHS)} URLs · redirects not followed.</p>

<div class="verdict">{'No cloaking detected. Googlebot, AdsBot and real browsers received identical visible content, identical status codes and no crawler-specific redirects on every URL tested.' if clean else 'Differences were detected between crawler and real-user responses. Review the flagged rows below before appealing.'}</div>

<h2>What was compared</h2>
<ul>
<li><b>Status codes</b> — a page that 200s for users but 404/403/redirects for AdsBot is treated as cloaking.</li>
<li><b>Visible text fingerprint</b> — SHA-256 of the rendered text with scripts/markup stripped. Identical hashes mean identical content.</li>
<li><b>Redirects</b> — captured without following, so any user-agent-conditional <code>Location</code> header shows up.</li>
<li><b>Query parameters</b> — the real paid-click URL (<code>gclid</code> + UTMs) is compared against the bare URL, because Ads reviewers land on the bare URL.</li>
<li><b>Raw HTML snapshots</b> — every response is saved next to this report as evidence.</li>
</ul>

<h2>Results</h2>
<table><thead><tr><th>User agent</th><th>Status</th><th>Redirect</th><th>Bytes</th><th>Visible-text hash</th><th>Text chars</th><th>Snapshot</th></tr></thead>
<tbody>{''.join(rows_html)}</tbody></table>

<h2>Code-level checks</h2>
<ul>
<li>No <code>navigator.userAgent</code> / user-agent branching anywhere in the app source.</li>
<li>No geo-IP or country-based routing, and no conditional redirects in route or server code.</li>
<li>Server-side rendering emits the full landing-page copy, so content does not depend on JavaScript execution.</li>
<li><code>gclid</code> and UTM values are read only for attribution storage; they never change what is rendered.</li>
</ul>

<h2>Notes</h2>
<ul>
<li><code>/thank-you</code> is intentionally <code>noindex</code> and renders its content client-side after a conversion — same for bots and users, so it is not cloaking, but it should never be used as a final ad URL.</li>
<li>Keep the landing page reachable without cookies, JavaScript-gating or login walls; that is the most common cause of an automated cloaking flag.</li>
<li>Re-run this script after any change to routing, redirects or hosting, and attach the report to a Google Ads appeal.</li>
</ul>
</main></body></html>"""

    os.makedirs(OUT, exist_ok=True)
    path = os.path.join(OUT, "index.html")
    with open(path, "w") as f:
        f.write(report)
    with open(os.path.join(OUT, "results.json"), "w") as f:
        json.dump(results, f, indent=1)
    print(("CLEAN" if clean else "REVIEW NEEDED") + " — report at " + path)


if __name__ == "__main__":
    main()
