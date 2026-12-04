const test = require("node:test");
const assert = require("node:assert/strict");
const { readMemberDirectory, matchingMembers, validMemberChoice } = require("../public/member-directory");
const rows = [
  ["Toastmaster", "Historic Person"],
  ["SOTM Member Directory", "Display name", "Status"],
  ["", "Alice Lee", "Active"],
  [],
  ["", "Malik", "Active"],
  ["", "Alina", "Inactive"],
  ["", "Karim", "Active"],
  ["", "karim", "Inactive"],
  ["", "Nora", "pending"],
  ["Another table"],
  ["", "Extra Person", "Active"],
];
test("directory only reads its roster and de-duplicates with inactive winning", () => {
  assert.deepEqual(readMemberDirectory(rows).map(({ name, active }) => [name, active]),
    [["Alice Lee", true], ["Alina", false], ["Karim", false], ["Malik", true]]);
  assert.equal(readMemberDirectory([rows[0]]), null);
});
test("partial names filter as typed, ignoring case and excluding inactive members", () => {
  const roster = readMemberDirectory(rows);
  assert.deepEqual(matchingMembers(roster, "aLI").map(x => x.name), ["Alice Lee", "Malik"]);
  assert.deepEqual(matchingMembers(roster, "Alice L").map(x => x.name), ["Alice Lee"]);
  assert.deepEqual(matchingMembers(roster, "nonmember"), []);
  assert.deepEqual(matchingMembers(null, ""), []);
});
test("typing is not a selection, and clearing must be explicit", () => {
  assert.equal(validMemberChoice("Ali", "Alice Lee"), false);
  assert.equal(validMemberChoice("Alice Lee", null), false);
  assert.equal(validMemberChoice("Alice Lee", "Alice Lee"), true);
  assert.equal(validMemberChoice("", "Alice Lee"), false);
  assert.equal(validMemberChoice("", ""), true);
});
