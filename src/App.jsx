import { useMemo, useState, useRef, useEffect } from "react";
import {
  ANGLES, MARKETS, BRAND, COMPETITOR_ADS, classify, saturation, brandCheck,
  newState, runDay, leader, trueBest, angle, weeklyBrief,
} from "./engine.js";

const SEED = 20261209;
const DAYS = 7;
const col = (k) => `var(--color-a-${k})`;

function Strip() {
  return (
    <div className="bg-ink text-white text-[13px] px-5 py-2 text-center">
      A concept demo by Dhruv Paleja for the Full-Stack Engineer, Ads Engine role at ElevenLabs. Not an ElevenLabs site or product. The brand, competitors and results are made up.
    </div>
  );
}

function Nav() {
  return (
    <nav className="max-w-[1160px] mx-auto px-5 md:px-8 flex items-center justify-between py-5">
      <a href="#top" className="font-display font-bold text-lg">Ads engine demo</a>
      <div className="hidden md:flex gap-7 text-[15px] text-graphite">
        <a href="#brief" className="hover:text-ink">Brief</a>
        <a href="#localize" className="hover:text-ink">Localize</a>
        <a href="#learn" className="hover:text-ink">Learn</a>
        <a href="#me" className="hover:text-ink">Who built it</a>
      </div>
    </nav>
  );
}

function Legend({ small }) {
  return (
    <div className={`flex flex-wrap gap-x-5 gap-y-2 ${small ? "text-[13px]" : "text-sm"} text-graphite`}>
      {ANGLES.map((a) => (
        <span key={a.k} className="inline-flex items-center gap-2">
          <span className="w-3 h-3 rounded-[3px]" style={{ background: col(a.k) }} />{a.label}
        </span>
      ))}
    </div>
  );
}

function ShareBar({ share, h = 30 }) {
  return (
    <div className="flex w-full rounded-md overflow-hidden bg-rule" style={{ height: h }}>
      {ANGLES.map((a) => (
        <div key={a.k} className="seg h-full" title={`${a.label}: ${Math.round(share[a.k] * 100)}%`}
          style={{ width: `${share[a.k] * 100}%`, background: col(a.k) }} />
      ))}
    </div>
  );
}

function Engine({ state, setState }) {
  const day = state.in.day;
  const timer = useRef(null);
  const [running, setRunning] = useState(false);
  const step = (s) => runDay(s, SEED + s.in.day + 1);
  const runWeek = () => {
    setRunning(true);
    let s = state;
    const tick = () => {
      s = step(s);
      setState(s);
      if (s.in.day < DAYS) timer.current = setTimeout(tick, 650);
      else setRunning(false);
    };
    tick();
  };
  useEffect(() => () => clearTimeout(timer.current), []);
  const done = day >= DAYS;

  return (
    <section id="top" className="max-w-[1160px] mx-auto px-5 md:px-8 pt-8 md:pt-14 pb-16">
      <div className="grid md:grid-cols-[1fr_1.35fr] gap-10 md:gap-14 items-start">
        <div>
          <h1 className="text-[44px] md:text-[64px] leading-[0.98] font-bold">
            Five markets. Five ad angles. One week to learn what wins where.
          </h1>
          <p className="mt-6 text-lg text-graphite max-w-[34ch]">
            {BRAND.name} is {BRAND.what}. Press run and the engine splits each market's daily budget across five angles,
            reads the clicks, and moves money toward what works there.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <button className="btn btn-ink" onClick={runWeek} disabled={running || done}>Run the week</button>
            <button className="btn btn-line" onClick={() => setState(step(state))} disabled={running || done}>Run one day</button>
            <button className="btn text-graphite hover:text-ink" onClick={() => { clearTimeout(timer.current); setRunning(false); setState(newState()); }} disabled={day === 0}>Reset</button>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-rule p-5 md:p-7 shadow-[0_1px_0_#dfe2e8]">
          <div className="flex items-baseline justify-between mb-5">
            <h2 className="text-xl font-bold">Budget split by angle</h2>
            <span className="text-graphite text-sm" aria-live="polite">Day {day} of {DAYS}</span>
          </div>
          <div className="space-y-5">
            {MARKETS.map((m) => {
              const s = state[m.k];
              const L = day ? leader(s) : null;
              const T = trueBest(m);
              return (
                <div key={m.k}>
                  <div className="flex justify-between text-[15px] mb-1.5">
                    <span><b>{m.name}</b> <span className="text-graphite">in {m.lang}</span></span>
                    <span className="text-graphite">
                      {L ? <>Leading: <b className="text-ink">{angle(L).label}</b>{done && (L === T ? <span className="text-pass"> (right)</span> : <span className="text-flag"> (not yet)</span>)}</> : "Even split"}
                    </span>
                  </div>
                  <ShareBar share={s.share} />
                </div>
              );
            })}
          </div>
          <div className="mt-6"><Legend small /></div>
          {done && (
            <p className="mt-5 text-[15px] text-graphite border-t border-rule pt-4">
              Each market's made-up audience secretly prefers a different angle. After a week the engine has found
              each one and put most of the money there, while still testing the rest a little.
            </p>
          )}
        </div>
      </div>
    </section>
  );
}

function Section({ id, title, lead, children }) {
  return (
    <section id={id} className="border-t border-rule">
      <div className="max-w-[1160px] mx-auto px-5 md:px-8 py-16 md:py-20">
        <h2 className="text-[34px] md:text-[44px] font-bold leading-[1.02] max-w-[22ch]">{title}</h2>
        {lead && <p className="mt-4 text-lg text-graphite max-w-[60ch]">{lead}</p>}
        <div className="mt-10">{children}</div>
      </div>
    </section>
  );
}

function Brief({ state }) {
  const sat = useMemo(saturation, []);
  const brief = weeklyBrief(state);
  const max = Math.max(...Object.values(sat));
  return (
    <Section id="brief" title="Monday's brief, written from what competitors ran."
      lead="Ten competitor ads from the week, sorted into angles. The engine checks which angles are getting crowded before it scales one.">
      <div className="grid md:grid-cols-2 gap-10">
        <div>
          <ul className="divide-y divide-rule border-y border-rule">
            {COMPETITOR_ADS.map((c, i) => {
              const k = classify(c.text);
              return (
                <li key={i} className="py-3 flex gap-4 items-start">
                  <span className="text-graphite w-20 shrink-0 text-sm pt-0.5">{c.who}</span>
                  <span className="flex-1">{c.text}</span>
                  <span className="text-[13px] px-2 py-0.5 rounded-full text-white shrink-0" style={{ background: col(k) }}>{angle(k).label}</span>
                </li>
              );
            })}
          </ul>
          <div className="mt-6 space-y-2">
            {ANGLES.map((a) => (
              <div key={a.k} className="flex items-center gap-3 text-sm">
                <span className="w-32 text-graphite">{a.label}</span>
                <div className="flex-1 h-2.5 bg-rule rounded"><div className="h-full rounded" style={{ width: `${(sat[a.k] / max) * 100}%`, background: col(a.k) }} /></div>
                <span className="w-16 text-right">{sat[a.k]} ad{sat[a.k] === 1 ? "" : "s"}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-rule p-6 md:p-8">
          <h3 className="text-2xl font-bold">This week's brief</h3>
          {brief.length === 0 ? (
            <p className="mt-4 text-graphite">Run the engine at the top first. The brief is written from its results.</p>
          ) : (
            <ul className="mt-5 space-y-4">
              {brief.map((b) => <li key={b.market} className="leading-relaxed">{b.text}</li>)}
            </ul>
          )}
        </div>
      </div>
    </Section>
  );
}

function Localize() {
  const [ak, setAk] = useState("problem");
  const [line, setLine] = useState("Guaranteed deep sleep tonight, the BEST app for insomnia!!");
  const [secs, setSecs] = useState(6);
  const issues = brandCheck(line, secs);
  return (
    <Section id="localize" title="One angle, written for each market and checked against the brand book."
      lead="Each line comes with a voice direction for the read. The brand-book check runs in all five languages, so a banned claim in German is caught too.">
      <div className="flex flex-wrap gap-2 mb-6" role="tablist">
        {ANGLES.map((a) => (
          <button key={a.k} role="tab" aria-selected={ak === a.k} onClick={() => setAk(a.k)}
            className={`px-4 py-2 rounded-full text-sm font-semibold border ${ak === a.k ? "text-white border-transparent" : "border-rule bg-white hover:border-ink"}`}
            style={ak === a.k ? { background: col(a.k) } : {}}>{a.label}</button>
        ))}
      </div>
      <div className="bg-white rounded-2xl border border-rule overflow-hidden">
        {MARKETS.map((m, i) => {
          const t = m.lines[ak];
          const iss = brandCheck(t, 10);
          return (
            <div key={m.k} className={`grid md:grid-cols-[180px_1fr_220px_110px] gap-2 md:gap-6 p-5 ${i ? "border-t border-rule" : ""}`}>
              <div><b>{m.name}</b><div className="text-sm text-graphite">{m.lang}</div></div>
              <div className="text-lg leading-snug" lang={m.k === "in" ? "hi" : m.k === "br" ? "pt-BR" : m.k === "de" ? "de" : m.k === "mx" ? "es-MX" : "en"}>{t}</div>
              <div className="text-sm text-graphite">{m.voice}</div>
              <div className={`text-sm font-semibold ${iss.length ? "text-flag" : "text-pass"}`}>{iss.length ? "Needs a fix" : "Passes"}</div>
            </div>
          );
        })}
      </div>

      <div className="mt-12 grid md:grid-cols-[1.2fr_1fr] gap-8 items-start">
        <div>
          <label htmlFor="try" className="font-display text-2xl font-bold">Try your own line</label>
          <textarea id="try" value={line} onChange={(e) => setLine(e.target.value)} rows={3}
            className="mt-3 w-full rounded-xl border border-rule bg-white p-4 text-lg focus:border-ink outline-none" />
          <div className="mt-3 flex items-center gap-2 text-sm">
            <span className="text-graphite">Read length</span>
            {[6, 10, 15].map((s) => (
              <button key={s} onClick={() => setSecs(s)} aria-pressed={secs === s}
                className={`px-3 py-1 rounded-full border ${secs === s ? "bg-ink text-white border-ink" : "border-rule bg-white"}`}>{s} seconds</button>
            ))}
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-rule p-6" aria-live="polite">
          {issues.length ? (
            <>
              <div className="font-semibold text-flag">{issues.length} thing{issues.length > 1 ? "s" : ""} to fix</div>
              <ul className="mt-3 space-y-2 list-disc pl-5">{issues.map((x) => <li key={x}>{x}</li>)}</ul>
            </>
          ) : (
            <div className="font-semibold text-pass">Passes the brand book. Ready for a voice read.</div>
          )}
          <p className="mt-4 text-sm text-graphite">Brand book: {BRAND.tone.join(", ")}. No medical or "best" claims.</p>
        </div>
      </div>
    </Section>
  );
}

function Learn({ state }) {
  const [mk, setMk] = useState("de");
  const m = MARKETS.find((x) => x.k === mk);
  const s = state[mk];
  return (
    <Section id="learn" title="How it decides where the money goes."
      lead="Every angle keeps a running guess of its click rate, with how unsure it still is. Each day the engine draws from those guesses and spends more on the angles that come out on top. Angles it barely knows still get tried, so a slow starter can catch up.">
      <div className="flex flex-wrap gap-2 mb-6">
        {MARKETS.map((x) => (
          <button key={x.k} onClick={() => setMk(x.k)} aria-pressed={mk === x.k}
            className={`px-4 py-2 rounded-full text-sm font-semibold border ${mk === x.k ? "bg-ink text-white border-ink" : "border-rule bg-white hover:border-ink"}`}>{x.name}</button>
        ))}
      </div>
      <div className="grid md:grid-cols-[1.3fr_1fr] gap-8">
        <div className="bg-white rounded-2xl border border-rule overflow-x-auto">
          <table className="w-full text-left min-w-[480px]">
            <thead className="text-sm text-graphite"><tr><th className="p-4 font-medium">Angle</th><th className="p-4 font-medium">Shown</th><th className="p-4 font-medium">Clicks</th><th className="p-4 font-medium">Click rate</th></tr></thead>
            <tbody>
              {ANGLES.map((a) => {
                const q = s.post[a.k];
                return (
                  <tr key={a.k} className="border-t border-rule">
                    <td className="p-4"><span className="inline-block w-3 h-3 rounded-[3px] mr-2 align-middle" style={{ background: col(a.k) }} />{a.label}</td>
                    <td className="p-4">{q.imp.toLocaleString("en-IN")}</td>
                    <td className="p-4">{q.clk.toLocaleString("en-IN")}</td>
                    <td className="p-4">{q.imp ? `${((q.clk / q.imp) * 100).toFixed(2)}%` : "–"}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <div>
          <h3 className="text-xl font-bold">{m.name}, day by day</h3>
          {s.history.length === 0 ? <p className="mt-3 text-graphite">Run the engine at the top to fill this in.</p> : (
            <div className="mt-4 space-y-2">
              {s.history.map((h, i) => (
                <div key={i} className="flex items-center gap-3"><span className="text-sm text-graphite w-12">Day {i + 1}</span><ShareBar share={h} h={16} /></div>
              ))}
            </div>
          )}
        </div>
      </div>
    </Section>
  );
}

function Plan() {
  const steps = [
    ["Week 1", "Sit with five people who run ads on the engine. Watch one full weekly cycle, and write down where they stop trusting it."],
    ["Week 2", "Ship the competitor feed into the weekly brief as a rough v0, like the one on this page, and see if anyone acts on it."],
    ["Week 3", "Add one new ad format end to end: generation, the brand check, launch, and reading results back."],
    ["Week 4", "Write evals for the parts that drift: angle tagging, localization tone, banned claims. Then put them on a dashboard the team actually opens."],
  ];
  return (
    <Section title="What I'd do in the first month.">
      <ol className="grid md:grid-cols-4 gap-6">
        {steps.map(([w, t]) => (
          <li key={w} className="border-t-2 border-ink pt-4"><div className="font-display font-bold text-lg">{w}</div><p className="mt-2 text-graphite">{t}</p></li>
        ))}
      </ol>
    </Section>
  );
}

function Me() {
  return (
    <section id="me" className="border-t border-rule">
      <div className="max-w-[1160px] mx-auto px-5 md:px-8 py-16 md:py-20">
        <div className="bg-ink text-white rounded-3xl p-8 md:p-12 grid md:grid-cols-[1.2fr_1fr] gap-10">
          <div>
            <h2 className="text-[34px] md:text-[44px] font-bold leading-[1.02]">I'm Dhruv. I build products end to end, and I run ads.</h2>
            <p className="mt-5 text-lg text-white/75 max-w-[52ch]">
              I co-founded Soul Yatri and built it without a spec: the NestJS API, Postgres, Redis queues, Razorpay and
              Stripe payments, and an AI calling agent. 5,000 astrologers use it. I also run Meta and Google ads and edit video,
              so I know the other side of an ads engine. I'm in Mumbai, which is inside your time-zone range, and I can join immediately.
            </p>
          </div>
          <div className="flex flex-col gap-3 text-lg">
            <a className="underline underline-offset-4 hover:text-[#9aa1ff]" href="https://dhruvpaleja.vercel.app">dhruvpaleja.vercel.app</a>
            <a className="underline underline-offset-4 hover:text-[#9aa1ff]" href="https://github.com/dhruvpaleja">github.com/dhruvpaleja</a>
            <a className="underline underline-offset-4 hover:text-[#9aa1ff]" href="https://linkedin.com/in/dhruvpaleja">linkedin.com/in/dhruvpaleja</a>
            <a className="underline underline-offset-4 hover:text-[#9aa1ff]" href="https://x.com/dhruvpaleja_19">x.com/dhruvpaleja_19</a>
            <p className="mt-4 text-white/60 text-base">I'm applying for the Ads Engine role on your careers page too.</p>
          </div>
        </div>
      </div>
    </section>
  );
}

export default function App() {
  const [state, setState] = useState(newState);
  return (
    <>
      <Strip />
      <Nav />
      <main>
        <Engine state={state} setState={setState} />
        <Brief state={state} />
        <Localize />
        <Learn state={state} />
        <Plan />
        <Me />
      </main>
      <footer className="max-w-[1160px] mx-auto px-5 md:px-8 py-10 text-sm text-graphite">
        Built by Dhruv Paleja as a job application. Not affiliated with or endorsed by ElevenLabs. Hushwave, Dozely, Nightjar and
        Loomrest are made-up names, and every number on this page is simulated in your browser. Nothing here launches real ads.
      </footer>
    </>
  );
}
