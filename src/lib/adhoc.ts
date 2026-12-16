import { recentTests, simplePage, type OneOffTest } from "./data";
import { rate } from "./metrics";

export const PROFILES = [
  { value: "mobile", label: "Mobile, 4G, Europe", device: "Mobile" as const, slow: 1 },
  { value: "desktop", label: "Desktop, broadband", device: "Desktop" as const, slow: 0.55 },
  { value: "slow", label: "Slow mobile, 3G", device: "Mobile" as const, slow: 1.7 },
];

export type ProfileValue = (typeof PROFILES)[number]["value"];

function hash(text: string) {
  let h = 2166136261;
  for (const c of text) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return (h >>> 0) / 4294967295;
}

export function cleanUrl(url: string) {
  return url.trim().replace(/^https?:\/\//, "").replace(/\/$/, "");
}

/** A made-up but stable result for any URL, so the same address always gives the same numbers. */
export function adHocTest(rawUrl: string, profile: ProfileValue = "mobile"): OneOffTest {
  const known = recentTests.find((t) => t.id === rawUrl);
  if (known) return known;
  const url = cleanUrl(rawUrl) || "example.com";
  const p = PROFILES.find((x) => x.value === profile) ?? PROFILES[0];
  const r = hash(url);
  const lcp = Math.round((1.5 + r * 2.4) * p.slow * 10) / 10;
  const inp = Math.round((90 + hash(url + "i") * 220) / 10) * 10;
  const cls = Math.round(hash(url + "c") * 0.2 * 100) / 100;
  const worst = [rate("lcp", lcp), rate("inp", inp), rate("cls", cls)];
  const status = worst.includes("poor") ? "failing" : worst.includes("needs-work") ? "needs-work" : "passing";
  const score = Math.max(25, Math.min(99, Math.round(100 - (lcp - 1) * 18 - cls * 60)));
  const fix =
    status === "passing" ? "Nothing urgent" : cls > 0.1 ? "A late banner moves the layout" : "Large images slow down loading";
  const where = p.device === "Desktop" ? "desktop, broadband" : profile === "slow" ? "mobile, 3G" : "mobile, 4G";
  return {
    id: url,
    url,
    device: p.device,
    status,
    lcp,
    tested: "Just now",
    page: simplePage("page", url, "", status, lcp, inp, cls, score, fix, `tested just now on ${where}, from Frankfurt`),
  };
}
