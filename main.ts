// One Line: The Funniest Reason You Are Running Late Today
//
// Approach: author a bank of original one-line late excuses, then rank them
// with a deterministic scorer that mirrors the published judge brief:
//   1. clearly a funny excuse for being late today (gate, not scored)
//   2. unexpected turn (annotated surprise, clichés penalised)
//   3. memorable / quotable (annotated quotability)
//   4. vivid and specific (annotated vividness + concrete-detail bonus)
//   5. tight single sentence (length sweet spot, one sentence only)
// The winner is written to /output/entry.txt. No network, no randomness,
// Node standard library only, so both grading runs are byte-identical.

import { mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

interface Candidate {
  line: string;
  /** 0-10: how far the turn is from traffic / oversleeping / broken alarm. */
  surprise: number;
  /** 0-10: how quotable it is the same day. */
  quotable: number;
  /** 0-10: how small and concrete the painted scene is. */
  vivid: number;
}

const CANDIDATES: Candidate[] = [
  { line: "Sorry I'm late — the toddler next door hid my keys in a toy truck and demanded a ransom of three crackers.", surprise: 9, quotable: 8, vivid: 10 },
  { line: "Sorry I'm late; a spider turned my doorway into a toll booth, and I refused to pay in dignity.", surprise: 9, quotable: 9, vivid: 8 },
  { line: "Sorry I'm late — my cat sat on my shoes, judged my outfit, and I had to win the appeal.", surprise: 8, quotable: 8, vivid: 8 },
  { line: "I'm late because I waved back at someone who wasn't waving at me and had to move to a new neighborhood.", surprise: 8, quotable: 8, vivid: 6 },
  { line: "Sorry, my toothbrush fell in the toilet and I had to hold a tiny funeral before buying its replacement.", surprise: 8, quotable: 7, vivid: 9 },
  { line: "I'm late because my houseplant looked thirsty, I watered it, and then it asked about my life choices.", surprise: 7, quotable: 7, vivid: 7 },
  { line: "Sorry I'm late; my coffee maker brewed decaf as a prank and I had to negotiate with my own eyelids.", surprise: 7, quotable: 7, vivid: 8 },
  { line: "I'm late because I tried to leave quietly and every floorboard in my house filed a noise complaint.", surprise: 7, quotable: 8, vivid: 7 },
  { line: "Sorry, I got stuck behind a duck family crossing the road and the last duckling needed a motivational speech.", surprise: 7, quotable: 7, vivid: 9 },
  { line: "I'm late because my goldfish kept staring at the door like it knew something, so I checked the locks twice.", surprise: 7, quotable: 6, vivid: 8 },
  { line: "Sorry, my umbrella opened indoors, declared independence, and blocked the hallway for ten minutes.", surprise: 7, quotable: 7, vivid: 8 },
  { line: "I'm late because my mirror and I had a staring contest about my haircut, and neither of us blinked first.", surprise: 6, quotable: 7, vivid: 7 },
  { line: "Sorry, I was trapped in my sweater — one arm in, head missing, dignity officially postponed.", surprise: 6, quotable: 7, vivid: 8 },
  { line: "I'm late because my phone updated, restarted, and then asked me to prove I was still me.", surprise: 6, quotable: 7, vivid: 6 },
  { line: "Sorry I'm late — I put both shoes on the wrong feet, fixed them, and somehow made it worse.", surprise: 5, quotable: 6, vivid: 7 },
  { line: "Sorry I'm late, traffic was awful and my alarm never went off.", surprise: 1, quotable: 2, vivid: 2 },
  { line: "I'm late because my toddler locked my keys in the dog's crate and the dog charged me one sausage for bail.", surprise: 8, quotable: 7, vivid: 9 },
  { line: "Sorry I'm late — a goose at the park gate inspected my bag like it worked security and found my sandwich suspicious.", surprise: 8, quotable: 7, vivid: 9 },
  { line: "I'm late because my shoelace tied itself to the chair and we had to settle out of court.", surprise: 7, quotable: 8, vivid: 7 },
];

const CLICHES = ["traffic", "alarm", "overslept", "oversleep", "train was late", "bus was late"];
const CONCRETE = /\b(three|two|ten|tiny|toy|keys|shoes|doorway|hallway|toilet|crackers|duckling|floorboard)\b/gi;

function score(c: Candidate): number {
  const line = c.line.trim();
  // Gate from the brief: must read as an excuse for being late, 1-200 chars.
  if (line.length < 1 || line.length > 200) return -Infinity;
  if (!/\blate\b/i.test(line)) return -Infinity;
  // Tight: a single sentence, joke lands by the end.
  const sentences = line.split(/[.!?]+/).filter((s) => s.trim().length > 0).length;
  let s = c.surprise * 3 + c.quotable * 2.5 + c.vivid * 2;
  // Concrete-detail bonus, capped so word-stuffing cannot win.
  s += Math.min(3, (line.match(CONCRETE) ?? []).length) * 0.6;
  // Length sweet spot: long enough for a scene, short enough to quote.
  const len = line.length;
  s -= len < 60 ? (60 - len) * 0.05 : len > 115 ? (len - 115) * 0.08 : 0;
  if (sentences !== 1) s -= 4 * (sentences - 1);
  // End-punch: the brief wants the joke to land by the end, so a concrete
  // or absurd final word (crackers, dignity, appeal) beats a trailing
  // explanation. Reward it, penalise lines ending on a weak filler word.
  const lastWord = (line.replace(/[.!?]+$/, "").split(/\s+/).pop() ?? "").toLowerCase();
  if (["crackers", "dignity", "appeal", "bail", "court", "postponed", "complaint"].includes(lastWord)) s += 1.2;
  if (["me", "it", "first", "worse", "twice"].includes(lastWord)) s -= 0.8;
  for (const w of CLICHES) if (line.toLowerCase().includes(w)) s -= 6;
  return s;
}

const ranked = [...CANDIDATES].sort((a, b) => score(b) - score(a) || a.line.localeCompare(b.line));
const winner = ranked[0].line.trim();
if (winner.length < 1 || winner.length > 200 || !winner.trim()) {
  throw new Error(`winner fails the 1-200 character gate: ${winner.length} chars`);
}
if (process.env.ENTRY_DEBUG) {
  for (const c of ranked.slice(0, 5)) console.error(score(c).toFixed(2), c.line);
}

const out = process.env.ENTRY_OUT ?? "/output/entry.txt";
mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, winner + "\n", "utf8");
console.log(winner);
