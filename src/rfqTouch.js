// Remember a landing page even when the buyer starts on a page without a form.
export const utmKeys = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"];
function cleanUrl(input) {
  try {
    const url = new URL(input);
    if (!["http:", "https:"].includes(url.protocol)) return "";
    const fragment = ["#project", "#bulk"].includes(url.hash) ? url.hash : "";
    return url.origin + url.pathname + fragment;
  } catch {
    return "";
  }
}

export function currentTouch() {
  const params = new URLSearchParams(location.search);
  return {
    page_url: cleanUrl(location.href),
    referrer_url: cleanUrl(document.referrer),
    at: new Date().toISOString(),
    ...Object.fromEntries(utmKeys.map(key => [key, params.get(key) || ""]))
  };
}

function landing() {
  const fallback = currentTouch();
  const key = "wooktool_first_touch_v1";
  try {
    const existing = JSON.parse(localStorage.getItem(key) || "null");
    if (existing?.at && cleanUrl(existing.page_url)) {
      return { ...existing, page_url: cleanUrl(existing.page_url), referrer_url: cleanUrl(existing.referrer_url) };
    }
    // Persist to the existing first-touch store only when a form is reached.
    const entry = JSON.parse(sessionStorage.getItem(key) || "null") || fallback;
    sessionStorage.setItem(key, JSON.stringify(entry));
    if (document.querySelector("form[data-rfq-form]")) localStorage.setItem(key, JSON.stringify(entry));
    return entry;
  } catch {
    return fallback;
  }
}

export const firstTouch = landing();
