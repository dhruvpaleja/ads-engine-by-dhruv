// A tiny ads engine: brief -> generate -> localize -> launch -> learn.
// Everything here is made up: the brand (Hushwave), competitors, markets' tastes and results.

export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const BRAND = {
  name: "Hushwave",
  what: "a sleep-sounds app (made up for this demo)",
  tone: ["calm", "plain", "second person", "one idea per ad"],
  banned: ["cure", "guaranteed", "clinically", "doctor", "#1", "best", "insomnia", "miracle", "forever",
    "cura", "garantido", "garantiert", "heilt", "garantizado", "insônia", "insomnio", "Schlaflosigkeit", "इलाज", "गारंटी"],
};

export const ANGLES = [
  { k: "demo", label: "Sound first", en: "Close your eyes for five seconds.", cue: ["close your eyes", "listen", "press play", "hear"] },
  { k: "problem", label: "3am scroll", en: "Still scrolling at 3am? Put the phone face down and press play.", cue: ["3am", "scrolling", "awake", "ceiling", "can't sleep"] },
  { k: "ritual", label: "Same time ritual", en: "Same sound. Same time. Your brain learns the rest.", cue: ["every night", "routine", "ritual", "same time", "habit"] },
  { k: "social", label: "Friends send it", en: "The sound your friends keep sending you.", cue: ["friends", "everyone", "people", "reviews", "loved"] },
  { k: "outcome", label: "Asleep faster", en: "Asleep before the playlist ends.", cue: ["asleep", "faster", "minutes", "deep sleep", "wake up"] },
];

export const MARKETS = [
  {
    k: "in", name: "India", lang: "Hindi", voice: "Soft, slow, Mumbai Hindi, 0.9x",
    lines: {
      demo: "पाँच सेकंड के लिए आँखें बंद कीजिए।",
      problem: "रात के 3 बजे भी स्क्रॉल कर रहे हैं? फ़ोन उल्टा रखिए और प्ले दबाइए।",
      ritual: "वही आवाज़, वही वक़्त। बाक़ी आपका दिमाग़ सीख लेगा।",
      social: "वो आवाज़ जो आपके दोस्त बार-बार भेजते हैं।",
      outcome: "प्लेलिस्ट ख़त्म होने से पहले नींद।",
    },
    truth: { demo: 0.021, problem: 0.034, ritual: 0.018, social: 0.026, outcome: 0.02 },
  },
  {
    k: "br", name: "Brazil", lang: "Portuguese", voice: "Warm, close mic, São Paulo, 0.95x",
    lines: {
      demo: "Feche os olhos por cinco segundos.",
      problem: "Ainda rolando a tela às 3 da manhã? Vire o celular e aperte o play.",
      ritual: "Mesmo som, mesma hora. Seu cérebro aprende o resto.",
      social: "O som que seus amigos não param de te mandar.",
      outcome: "Dormindo antes da playlist acabar.",
    },
    truth: { demo: 0.022, problem: 0.024, ritual: 0.017, social: 0.033, outcome: 0.019 },
  },
  {
    k: "de", name: "Germany", lang: "German", voice: "Low, even, no music bed, 0.85x",
    lines: {
      demo: "Schließ für fünf Sekunden die Augen.",
      problem: "Um 3 Uhr nachts noch am Scrollen? Handy umdrehen, Play drücken.",
      ritual: "Gleicher Klang, gleiche Uhrzeit. Den Rest lernt dein Kopf.",
      social: "Der Sound, den dir deine Freunde ständig schicken.",
      outcome: "Eingeschlafen, bevor die Playlist endet.",
    },
    truth: { demo: 0.031, problem: 0.017, ritual: 0.024, social: 0.014, outcome: 0.019 },
  },
  {
    k: "mx", name: "Mexico", lang: "Spanish", voice: "Gentle, smiling, CDMX, 0.95x",
    lines: {
      demo: "Cierra los ojos cinco segundos.",
      problem: "¿Sigues scrolleando a las 3 a. m.? Voltea el celular y dale play.",
      ritual: "Mismo sonido, misma hora. Tu cerebro aprende el resto.",
      social: "El sonido que tus amigos no dejan de mandarte.",
      outcome: "Dormido antes de que termine la playlist.",
    },
    truth: { demo: 0.02, problem: 0.023, ritual: 0.03, social: 0.025, outcome: 0.018 },
  },
  {
    k: "us", name: "United States", lang: "English", voice: "Calm narrator, neutral US, 1.0x",
    lines: Object.fromEntries(ANGLES.map((a) => [a.k, a.en])),
    truth: { demo: 0.024, problem: 0.022, ritual: 0.019, social: 0.018, outcome: 0.03 },
  },
];

// Competitor ads seen this week (made up), classified by angle with simple cues.
export const COMPETITOR_ADS = [
  { who: "Dozely", text: "Close your eyes and listen to the ocean for ten seconds." },
  { who: "Dozely", text: "Loved by people who used to dread bedtime." },
  { who: "Nightjar", text: "Awake at 3am staring at the ceiling? We get it." },
  { who: "Nightjar", text: "Press play and hear the rain roll in." },
  { who: "Nightjar", text: "Fall asleep faster, wake up lighter." },
  { who: "Loomrest", text: "Your friends already switched. Here's why." },
  { who: "Loomrest", text: "Deep sleep in minutes, not hours." },
  { who: "Loomrest", text: "Listen. That's the whole trick." },
  { who: "Dozely", text: "Asleep faster than your phone can buzz." },
  { who: "Nightjar", text: "Can't sleep? Stop scrolling and try this." },
];

export function classify(text) {
  const t = text.toLowerCase();
  let best = null, score = 0;
  for (const a of ANGLES) {
    const s = a.cue.filter((c) => t.includes(c)).length;
    if (s > score) { score = s; best = a.k; }
  }
  return best || "outcome";
}

export function saturation() {
  const n = Object.fromEntries(ANGLES.map((a) => [a.k, 0]));
  COMPETITOR_ADS.forEach((c) => n[classify(c.text)]++);
  return n;
}

// Brand check: banned claims in any of the five languages, tone and length.
export function brandCheck(line, seconds = 10) {
  const issues = [];
  const low = line.toLowerCase();
  const hit = BRAND.banned.filter((w) => low.includes(w.toLowerCase()));
  if (hit.length) issues.push(`Claim the brand book bans: "${hit.join('", "')}"`);
  if ((line.match(/!/g) || []).length > 1) issues.push("More than one exclamation mark. The tone is calm.");
  if (/[A-Z]{5,}/.test(line)) issues.push("Shouting in capitals. The tone is calm.");
  const words = line.trim().split(/\s+/).filter(Boolean).length;
  const max = Math.round(seconds * 2.3);
  if (words > max) issues.push(`${words} words won't fit a ${seconds}-second read (about ${max} max).`);
  if (!line.trim()) issues.push("Empty line.");
  return issues;
}

// Thompson sampling with Beta posteriors: each day, spend follows sampled click rates.
function gamma(r, k) {
  // Marsaglia-Tsang, k >= 1
  const d = k - 1 / 3, c = 1 / Math.sqrt(9 * d);
  for (;;) {
    let x, v;
    do {
      const u1 = r(), u2 = r();
      x = Math.sqrt(-2 * Math.log(u1 || 1e-9)) * Math.cos(2 * Math.PI * u2);
      v = 1 + c * x;
    } while (v <= 0);
    v = v * v * v;
    const u = r();
    if (u < 1 - 0.0331 * x ** 4 || Math.log(u) < 0.5 * x * x + d * (1 - v + Math.log(v))) return d * v;
  }
}
function beta(r, a, b) { const x = gamma(r, a), y = gamma(r, b); return x / (x + y); }

export function newState() {
  return Object.fromEntries(MARKETS.map((m) => [m.k, {
    day: 0,
    post: Object.fromEntries(ANGLES.map((a) => [a.k, { a: 1, b: 1, imp: 0, clk: 0 }])),
    share: Object.fromEntries(ANGLES.map((a) => [a.k, 0.2])),
    history: [],
  }]));
}

export function runDay(state, seed, budget = 4000) {
  const r = rng(seed);
  const next = structuredClone(state);
  for (const m of MARKETS) {
    const s = next[m.k];
    const wins = Object.fromEntries(ANGLES.map((a) => [a.k, 0]));
    const DRAWS = 200;
    for (let i = 0; i < DRAWS; i++) {
      let bk = null, bv = -1;
      for (const a of ANGLES) { const p = s.post[a.k]; const v = beta(r, p.a, p.b); if (v > bv) { bv = v; bk = a.k; } }
      wins[bk]++;
    }
    // keep a floor so every angle keeps learning
    const share = {};
    for (const a of ANGLES) share[a.k] = 0.04 + 0.8 * (wins[a.k] / DRAWS);
    for (const a of ANGLES) {
      const imp = Math.round(budget * share[a.k]);
      const p = m.truth[a.k];
      let clk = 0;
      // normal approximation of binomial
      const mean = imp * p, sd = Math.sqrt(imp * p * (1 - p));
      const z = Math.sqrt(-2 * Math.log(r() || 1e-9)) * Math.cos(2 * Math.PI * r());
      clk = Math.max(0, Math.round(mean + z * sd));
      const q = s.post[a.k];
      q.a += clk; q.b += imp - clk; q.imp += imp; q.clk += clk;
    }
    s.share = share;
    s.day += 1;
    s.history.push(share);
  }
  return next;
}

export function leader(s) {
  let bk = null, bv = -1;
  for (const a of ANGLES) { const q = s.post[a.k]; const v = q.a / (q.a + q.b); if (v > bv) { bv = v; bk = a.k; } }
  return bk;
}
export const trueBest = (m) => ANGLES.reduce((b, a) => (m.truth[a.k] > m.truth[b] ? a.k : b), ANGLES[0].k);
export const angle = (k) => ANGLES.find((a) => a.k === k);

export function weeklyBrief(state) {
  const sat = saturation();
  const lines = [];
  for (const m of MARKETS) {
    const s = state[m.k];
    if (!s.day) continue;
    const L = leader(s);
    const q = s.post[L];
    const rate = q.clk / Math.max(1, q.imp);
    const others = ANGLES.filter((a) => a.k !== L).map((a) => s.post[a.k]);
    const base = others.reduce((t, o) => t + o.clk, 0) / Math.max(1, others.reduce((t, o) => t + o.imp, 0));
    const lift = base ? rate / base : 1;
    const crowded = sat[L] >= 3;
    lines.push({
      market: m.name,
      text: `${angle(L).label} leads in ${m.name} at ${(rate * 100).toFixed(1)}% click rate, ${lift.toFixed(1)}x the other angles. ${crowded
        ? `Competitors ran ${sat[L]} ads on this angle this week, so test a fresh ${m.lang} variant before it wears out.`
        : sat[L] === 0 ? "No competitor ran this angle this week, so keep scaling it." : `Only ${sat[L]} competitor ad${sat[L] === 1 ? "" : "s"} on this angle, so keep scaling it.`}`,
    });
  }
  return lines;
}
