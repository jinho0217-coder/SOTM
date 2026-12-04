"use strict";

const SOTM_DIRECTORY_MARKER = "SOTM Member Directory";

function memberKey(value) {
  return String(value ?? "").trim().normalize("NFKC").toLowerCase();
}

function readMemberDirectory(rows) {
  const start = rows.findIndex(row => row[0] === SOTM_DIRECTORY_MARKER);
  if (start < 0) return null;
  const members = new Map();
  for (const [marker, raw, status] of rows.slice(start + 1)) {
    if (String(marker ?? "").trim()) break;
    const name = String(raw ?? "").trim();
    if (!name || name.length > 80 || /^◷|\s\(G\)$/i.test(name)) continue;
    const state = memberKey(status);
    if (state !== "active" && state !== "inactive") continue;
    const key = memberKey(name);
    const prior = members.get(key);
    members.set(key, { name: prior?.name ?? name, active: state === "active" && prior?.active !== false });
  }
  return [...members.values()].sort((a, b) => a.name.localeCompare(b.name, "en", { sensitivity: "base" }));
}

function matchingMembers(members, query) {
  const key = memberKey(query);
  return (members || []).filter(member => member.active && memberKey(member.name).includes(key));
}

function validMemberChoice(value, selected) {
  return String(value ?? "").trim() === selected;
}

async function fetchPublicMemberDirectory(config, fetcher = fetch) {
  if (!config?.supabaseUrl || !config.publishableKey?.startsWith("sb_publishable_")) throw new Error("SOTM roster is not configured.");
  const url = new URL("/rest/v1/sotm_members", config.supabaseUrl);
  url.search = new URLSearchParams({ select: "display_name,active", active: "eq.true", order: "display_name.asc" });
  const response = await fetcher(url, {
    headers: { apikey: config.publishableKey, Accept: "application/json" },
    cache: "no-store",
    signal: AbortSignal.timeout(8000),
  });
  if (!response.ok) throw new Error(`SOTM roster returned HTTP ${response.status}.`);
  const rows = await response.json();
  if (!Array.isArray(rows) || rows.some(row => typeof row.display_name !== "string" || row.active !== true)) {
    throw new Error("Invalid SOTM roster response.");
  }
  return readMemberDirectory([[SOTM_DIRECTORY_MARKER], ...rows.map(row => ["", row.display_name, "Active"])]);
}

if (typeof module !== "undefined") module.exports = { memberKey, readMemberDirectory, matchingMembers, validMemberChoice, fetchPublicMemberDirectory };
