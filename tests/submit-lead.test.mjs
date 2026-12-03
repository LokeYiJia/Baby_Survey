import assert from "node:assert/strict";
import test from "node:test";
import { onRequest } from "../functions/api/submit-lead.js";

const prenatalPreparedness = {
  "Pregnancy complications coverage": "Yes", "Baby medical card planning": "No",
  "Critical illness protection for parents": "Yes", "Income protection for parents": "No",
  "Emergency cesarean section for early delivery": "Yes",
};
const existingCoverage = { "Medical card": "Yes", "Life insurance": "Yes", "Critical illness plan": "No", "Investment / savings plan": "No", "Baby insurance plan": "No" };
const valid = () => ({ fullName: "Alex Tan", contactNumber: "0123456789", icLast4: "0123", ageBand: "25–30", occupation: "Designer", currentStage: "Currently pregnant", pregnancyWeek: "20", expectedDueDate: "2026-12-20", babyAge: "", numberOfChildren: "0 (First child on the way / planning)", prenatalPreparedness: { ...prenatalPreparedness }, mainConcerns: ["Baby hospitalization expenses"], existingCoverage: { ...existingCoverage }, currentInsurer: "Great Eastern", agentSatisfaction: "Satisfied", consent: true, presentationDone: "Yes", potentialFollowUp: "Yes", onTheSpotCloseCase: "No", anp: "", gaveOutGifts: "Yes", giftDetails: "Baby care gift set", remarks: "Requested a follow-up call.", agentName: "Jamie Lim", agentId: "012345", agentEmail: "jamie@example.com", roadshowLocation: "Smart Kiddies", gmName: "Morgan Lee" });
const call = (payload = valid(), env = { GOOGLE_SHEETS_WEBHOOK_URL: "https://script.google.test/exec" }) => onRequest({ request: new Request("https://example.test/api/submit-lead", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) }), env });

test("accepts and forwards a valid survey", async (t) => {
  const originalFetch = globalThis.fetch; let forwarded;
  globalThis.fetch = async (_url, init) => { forwarded = JSON.parse(init.body); return new Response('{"success":true}', { headers: { "Content-Type": "application/json" } }); };
  t.after(() => { globalThis.fetch = originalFetch; });
  const response = await call(); assert.equal(response.status, 200); assert.deepEqual(await response.json(), { success: true });
  assert.equal(forwarded.contactNumber, "0123456789"); assert.match(forwarded.prenatalPreparedness, /Pregnancy complications coverage: Yes/); assert.equal("consent" in forwarded, false);
  assert.equal(forwarded.agentEmail, "jamie@example.com");
});

test("rejects an invalid agent email", async () => {
  const payload = valid(); payload.agentEmail = "not-an-email";
  const response = await call(payload); assert.equal(response.status, 400); assert.match((await response.json()).error, /agentEmail/);
});

test("requires exactly four IC digits", async () => {
  for (const icLast4 of ["123", "12345", "12A4"]) {
    const payload = valid(); payload.icLast4 = icLast4;
    const response = await call(payload); assert.equal(response.status, 400); assert.match((await response.json()).error, /icLast4/);
  }
});

test("requires an Agent ID of five to seven digits", async (t) => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async () => new Response('{"success":true}', { headers: { "Content-Type": "application/json" } });
  t.after(() => { globalThis.fetch = originalFetch; });
  const sevenDigits = valid(); sevenDigits.agentId = "1234567";
  assert.equal((await call(sevenDigits)).status, 200);
  for (const agentId of ["1234", "12345678", "A12345"]) {
    const payload = valid(); payload.agentId = agentId;
    const response = await call(payload); assert.equal(response.status, 400); assert.match((await response.json()).error, /agentId/);
  }
});

test("accepts only the configured roadshow locations", async (t) => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async () => new Response('{"success":true}', { headers: { "Content-Type": "application/json" } });
  t.after(() => { globalThis.fetch = originalFetch; });

  const tce = valid(); tce.roadshowLocation = "TCE baby";
  assert.equal((await call(tce)).status, 200);
  const invalid = valid(); invalid.roadshowLocation = "Baby Expo";
  const response = await call(invalid); assert.equal(response.status, 400); assert.match((await response.json()).error, /roadshowLocation/);
});

test("defaults omitted follow-up outcomes to No", async (t) => {
  const originalFetch = globalThis.fetch; let forwarded;
  globalThis.fetch = async (_url, init) => { forwarded = JSON.parse(init.body); return new Response('{"success":true}', { headers: { "Content-Type": "application/json" } }); };
  t.after(() => { globalThis.fetch = originalFetch; });
  const payload = valid(); payload.presentationDone = ""; delete payload.potentialFollowUp; payload.onTheSpotCloseCase = ""; delete payload.gaveOutGifts;
  const response = await call(payload); assert.equal(response.status, 200);
  assert.equal(forwarded.presentationDone, "No"); assert.equal(forwarded.potentialFollowUp, "No"); assert.equal(forwarded.onTheSpotCloseCase, "No"); assert.equal(forwarded.gaveOutGifts, "No");
});

test("requires ANP only for an on-the-spot close", async (t) => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async () => new Response('{"success":true}', { headers: { "Content-Type": "application/json" } });
  t.after(() => { globalThis.fetch = originalFetch; });
  const closed = valid(); closed.onTheSpotCloseCase = "Yes"; closed.anp = "";
  assert.equal((await call(closed)).status, 400);
  const notClosed = valid(); notClosed.onTheSpotCloseCase = "No"; notClosed.anp = "ignored";
  const response = await call(notClosed); assert.equal(response.status, 200);
});

test("accepts optional agent name, GM name, and gift details", async (t) => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async () => new Response('{"success":true}', { headers: { "Content-Type": "application/json" } });
  t.after(() => { globalThis.fetch = originalFetch; });
  const withGift = valid(); withGift.agentName = ""; withGift.gmName = ""; withGift.giftDetails = "";
  assert.equal((await call(withGift)).status, 200);
  const withoutGift = valid(); withoutGift.gaveOutGifts = "No"; withoutGift.giftDetails = "ignored";
  assert.equal((await call(withoutGift)).status, 200);
});

test("accepts sections 2 through 8 when left blank", async (t) => {
  const originalFetch = globalThis.fetch; let forwarded;
  globalThis.fetch = async (_url, init) => { forwarded = JSON.parse(init.body); return new Response('{"success":true}', { headers: { "Content-Type": "application/json" } }); };
  t.after(() => { globalThis.fetch = originalFetch; });
  const payload = valid();
  Object.assign(payload, { currentStage: "", pregnancyWeek: "", expectedDueDate: "", babyAge: "", numberOfChildren: "", prenatalPreparedness: {}, mainConcerns: [], existingCoverage: {}, currentInsurer: "", agentSatisfaction: "" });
  const response = await call(payload); assert.equal(response.status, 200);
  assert.equal(forwarded.currentStage, ""); assert.equal(forwarded.prenatalPreparedness, ""); assert.equal(forwarded.mainConcerns, "");
});

test("does not expose the webhook when configuration is missing", async () => {
  const response = await call(valid(), {}); assert.equal(response.status, 500); const result = await response.json(); assert.equal(JSON.stringify(result).includes("script.google"), false);
});
