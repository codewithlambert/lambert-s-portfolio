import { useEffect, useMemo, useRef, useState } from "react";

const REPO = "https://github.com/codewithlambert/naija-pidgin-lm";

/** One test sentence: english, human pidgin, then qwen's answers before and after, into pidgin and into english. */
type Row = [string, string, string, string, string, string];

/** All 500 saved answers from Qwen3 1.7B (results/trained in the repo), before and after training. Nothing is generated here. */
export function PidginAnswers() {
  const [rows, setRows] = useState<Row[]>([]);
  const [failed, setFailed] = useState(false);
  const [toPidgin, setToPidgin] = useState(true);
  const [find, setFind] = useState("");
  const [at, setAt] = useState(8);
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const seen = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      seen.disconnect();
      fetch("/pidgin-answers.json").then((r) => (r.ok ? r.json() : Promise.reject())).then(setRows).catch(() => setFailed(true));
    }, { rootMargin: "600px" });
    seen.observe(box.current!);
    return () => seen.disconnect();
  }, []);

  const word = find.trim().toLowerCase();
  const hits = useMemo(() => rows.map((_, i) => i).filter((i) => !word || rows[i][toPidgin ? 0 : 1].toLowerCase().includes(word)), [rows, word, toPidgin]);
  const spot = Math.min(at, Math.max(0, hits.length - 1)), row = rows[hits[spot]];
  const [asked, human, before, after] = row ? (toPidgin ? [row[0], row[1], row[2], row[3]] : [row[1], row[0], row[4], row[5]]) : [];

  return (
    <div ref={box} className="[--ink:#fff] [--paper:#000]">
      <p>these are the model's real saved answers on the 500 test sentences. pick any one. it isn't running live: some of the training text has no licence, so I can't put the trained model online.</p>
      <div className="mt-7 flex flex-wrap items-center gap-2" role="group" aria-label="translation direction">
        <button type="button" className="choice" aria-pressed={toPidgin} onClick={() => setToPidgin(true)}>english to pidgin</button>
        <button type="button" className="choice" aria-pressed={!toPidgin} onClick={() => setToPidgin(false)}>pidgin to english</button>
      </div>
      <label className="mt-6 block">
        <span className="text-base text-muted-foreground">find a sentence with this word in it</span>
        <input value={find} onChange={(e) => { setFind(e.target.value); setAt(0); }} type="search" placeholder={toPidgin ? "try: music" : "try: pikin"} className="mt-2 block w-full rounded-full border border-white/40 bg-transparent px-5 py-3 text-lg text-white outline-none placeholder:text-white/55 focus:border-white" />
      </label>
      <div className="mt-6 min-h-[22rem] rounded-[1.5rem] bg-white/[0.07] p-5 lg:p-7" aria-live="polite">
        {failed ? <p>the answers didn't load. <a className="deck-link" href={`${REPO}/tree/main/results/trained`} target="_blank" rel="noopener noreferrer">read them on github</a></p>
          : !rows.length ? <p className="text-muted-foreground">getting the 500 answers</p>
          : !row ? <p>none of the test sentences has "{find.trim()}" in it. try another word.</p>
          : (
            <dl className="space-y-5">
              {[["it was asked to translate", asked], ["before training", before], ["after training", after], ["what a person wrote", human]].map(([label, text]) => (
                <div key={label}>
                  <dt className="text-base text-muted-foreground">{label}</dt>
                  <dd className={`mt-1 leading-snug [overflow-wrap:anywhere] ${label === "after training" ? "text-xl font-semibold text-white lg:text-2xl" : ""}`}>{text}</dd>
                </div>
              ))}
            </dl>
          )}
      </div>
      <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-3">
        <button type="button" className="btn btn-solid disabled:opacity-50" disabled={hits.length < 2} onClick={() => setAt((spot + 1 + Math.floor(Math.random() * (hits.length - 1))) % hits.length)}>another one</button>
        {rows.length > 0 && <span className="text-base text-muted-foreground">{hits.length === 1 ? "1 sentence" : `${hits.length} sentences`}</span>}
      </div>
    </div>
  );
}

const SCORES = [
  ["copying the input, no ai", 71.4, 47.2, 70.5, 47.6],
  ["gemma 3 1b, before", 47.2, 33.7, 64.6, 45.6],
  ["gemma 3 1b, after", 83.1, 52.9, 78.8, 52.4],
  ["qwen3 1.7b, before", 65.8, 43.9, 77.4, 52.9],
  ["qwen3 1.7b, after", 83.4, 53.1, 79.3, 54.7],
] as const;

export const PidginTest = () => (
  <>
    <p>the exam is 500 sentences from warri, a public test set with a human translation in two pidgin spellings: bbc style and wikipedia style. every model answers in both directions. I score it with chrf++, which counts how much of the wording matches the human's, out of 100.</p>
    <p className="mt-5">copying the input is on the table because it nearly fooled me. it beat every untrained model at english to pidgin, so a score means nothing until it beats that line.</p>
    <div className="mt-7 overflow-x-auto" tabIndex={0} role="region" aria-label="scores table">
      <table className="w-full min-w-[34rem] text-left text-base tabular-nums lg:text-lg">
        <caption className="sr-only">chrf++ scores, higher is better</caption>
        <thead><tr className="border-b border-white/30 align-bottom"><th scope="col" className="py-3 pr-4 font-semibold">higher is better</th>{["to pidgin, bbc", "to pidgin, wiki", "to english, bbc", "to english, wiki"].map((h) => <th key={h} scope="col" className="py-3 pl-4 text-right font-semibold">{h}</th>)}</tr></thead>
        <tbody>{SCORES.map(([name, ...scores]) => (
          <tr key={name} className={`border-b border-white/15 ${name.endsWith("after") ? "font-bold text-white" : ""}`}><th scope="row" className="py-3 pr-4 font-[inherit]">{name}</th>{scores.map((n, i) => <td key={i} className="py-3 pl-4 text-right">{n.toFixed(1)}</td>)}</tr>
        ))}</tbody>
      </table>
    </div>
    <p className="mt-6">after training the two models are level. a paired bootstrap (1,000 resamples) found one gap that isn't luck: qwen is 2.25 points ahead on wikipedia-style pidgin to english.</p>
  </>
);

export const PidginTraining = () => (
  <>
    <dl>
      {[
        ["method", "lora, rank 16, alpha 32, dropout 0.05, on every linear layer"],
        ["data", "8,000 examples per model, read once. bbc pidgin news (english to pidgin only, because its english side is unreliable) and human-translated biology sentences in both directions"],
        ["cleaning", "3 to 80 words a side. no duplicates, no rows where the pidgin equals the english, and nothing that shares 8 words in a row with the exam"],
        ["settings", "learning rate 2e-4 on a cosine schedule, 16 examples a step, 256 tokens at most, seed 13"],
        ["machine", "one free t4 gpu. about 35 minutes for gemma, 54 for qwen"],
        ["answers", "greedy decoding, so the same model gives the same answer every time"],
      ].map(([k, v]) => (
        <div key={k} className="grid gap-x-6 gap-y-1 border-b border-white/15 py-4 first:pt-0 last:border-0 sm:grid-cols-[7rem_minmax(0,1fr)]"><dt className="font-bold text-white">{k}</dt><dd>{v}</dd></div>
      ))}
    </dl>
  </>
);

export const PidginLimits = () => (
  <ul className="space-y-4">
    {[
      "going to english, it leaves pidgin inside the answer. on wikipedia-style sentences that rose from 96 to 127 out of 500 for qwen, and from 6 to 168 for gemma, while the score went up.",
      "the likely cause is that the only pidgin to english training pairs were about biology. I haven't tested that yet.",
      "only one person has rated the answers, and only ten of them. chrf++ measures wording, not meaning.",
      "the trained weights aren't public, because the bbc text has no stated licence.",
    ].map((x) => <li key={x} className="border-b border-white/15 pb-4 last:border-0 last:pb-0">{x}</li>)}
  </ul>
);

export const PidginRerun = () => (
  <>
    <p>you don't need my computer. score my saved answers on any laptop, or train it again on a free kaggle or colab gpu with notebook 02 (gemma) or 03 (qwen).</p>
    <pre tabIndex={0} aria-label="commands to score the saved answers" className="mt-6 overflow-x-auto rounded-[1.25rem] bg-white/[0.07] p-5 font-mono text-[0.95rem] leading-relaxed text-white"><code>{`git clone ${REPO}.git
cd naija-pidgin-lm
pip install -r requirements.txt
python scripts/score_baseline.py --dir results/trained
python scripts/leftover_pidgin.py --dir results/trained`}</code></pre>
    <a href={`${REPO}#recreate-it`} target="_blank" rel="noopener noreferrer" className="btn btn-line mt-6">full steps on github</a>
  </>
);
