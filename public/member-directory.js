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

if (typeof module !== "undefined") module.exports = { memberKey, readMemberDirectory, matchingMembers, validMemberChoice };
