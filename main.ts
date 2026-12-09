// ETH Tomorrow: Sharpest Price Call Wins — make.fun
// u-hamsyh-eth-tomorrow-sharpest-price-call-wins-0dd87ac4 ($2, free entry)
// Writes the Dec 9, 2026 trading-day ETH call to /output/entry.txt.
// (Bounty published Dec 9 00:00 UTC; "tomorrow" is the Dec 9 session.)
//
// Thesis, researched Dec 9, 2026 ~07:20 WIB (00:20 UTC):
// ETH spot is $1,432.11 (CoinGecko) on the morning of the Fed's decision
// day. The FOMC meets Dec 8-9 and announces at 2pm ET today, Wednesday
// Dec 9; a 25bp hike to 4.00-4.25% is ~95% priced in (CME FedWatch), so
// the hike itself is not the trade — the surprise that matters is a
// hawkish 2027 dot plot, and risk desks de-risk into the print. The sharp
// call is to short spot into the decision, target $1,380, and the call is
// dead only on a daily close above $1,480 — a close, not an intraday wick,
// so a stop-hunt spike does not kill it.
//
// Sources: CoinGecko ETH/USD spot $1,432.11, Dec 9 2026 07:19 WIB;
// Kiplinger / RoboForex / ForexNews, Dec 7-8 2026 (FOMC Dec 8-9, decision
// Wed Dec 9 2pm ET, +25bp ~95% priced, dot plot + Chair Warsh presser).
// The program is deterministic: no network, no clock, no randomness —
// the call below is fixed and authored here.
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// Market snapshot at build time (Dec 9, 2026 ~07:20 WIB).
const SPOT_USD = 1432; // CoinGecko ETH/USD spot, rounded to the dollar
const TARGET_USD = 1380; // short target: ~3.6% below spot into the print
const INVALIDATION_USD = 1480; // dead on a daily CLOSE above this level

// The call: two sentences. Sentence 1 commits to a direction and a price
// path with the single key catalyst; sentence 2 states the exact
// invalidation level. No hedge, no second scenario, no recap.
const CALL =
  `Short ETH at $${SPOT_USD.toLocaleString("en-US")} into Wednesday's 2pm ET Fed decision: ` +
  `a 25bp hike to 4.00–4.25% is 95% priced, so the surprise is a hawkish dot plot, ` +
  `target $${TARGET_USD.toLocaleString("en-US")}. ` +
  `Wrong if ETH closes above $${INVALIDATION_USD.toLocaleString("en-US")}.`;

// The house gate: /output/entry.txt must be UTF-8 text of 1 to 240
// characters, not only white space, in one or two sentences.
// Split only on sentence-ending punctuation followed by whitespace:
// a naive split on every "." would count the decimals in "4.00–4.25%"
// as sentence breaks.
function sentenceCount(text: string): number {
  return text
    .split(/(?<=[.!?])\s+/)
    .map((part) => part.trim())
    .filter((part) => part.length > 0).length;
}

function validateCall(text: string): void {
  if (text.trim().length === 0) {
    throw new Error("call must not be only white space");
  }
  if (text.length < 1 || text.length > 240) {
    throw new Error(`call must be 1-240 characters, got ${text.length}`);
  }
  const sentences = sentenceCount(text);
  if (sentences < 1 || sentences > 2) {
    throw new Error(`call must be 1-2 sentences, got ${sentences}`);
  }
  // The judge's first criterion is on-subject: tomorrow, ETH, one key
  // catalyst and an exact invalidation level must all be present.
  const required = ["ETH", "Fed", `$${INVALIDATION_USD.toLocaleString("en-US")}`];
  for (const token of required) {
    if (!text.includes(token)) {
      throw new Error(`call is missing required element: ${token}`);
    }
  }
  // The thesis must stay internally consistent: short from spot toward
  // the target, and the invalidation must sit above spot.
  if (!(TARGET_USD < SPOT_USD && SPOT_USD < INVALIDATION_USD)) {
    throw new Error("price levels out of order: target < spot < invalidation");
  }
  // No hedge and no range: the judge rejects two-sided or approximate
  // calls, so the text must contain no hedge word and no "~"/"around".
  const banned = ["maybe", "could", "either way", "range", "~", "around", "approx"];
  for (const word of banned) {
    if (text.toLowerCase().includes(word)) {
      throw new Error(`call contains hedge/range language: ${word}`);
    }
  }
  // Exactly one invalidation price: a second "$" figure that reads as a
  // level would blur which price proves the call wrong.
  const priceMentions = text.match(/\$\d[\d,]*/g) ?? [];
  if (priceMentions.length !== 3) {
    throw new Error(`expected exactly 3 price mentions (spot, target, invalidation), got ${priceMentions.length}`);
  }
}

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
validateCall(CALL);
mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, "entry.txt"), CALL, "utf8");
console.log(`Wrote ${CALL.length} chars to ${join(outDir, "entry.txt")}`);
