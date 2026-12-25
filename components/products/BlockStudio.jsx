"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import { Minus, Play, Plus, RotateCcw, Square, X } from "lucide-react";
import Glyph from "@/components/ui/Glyph";
import { useScene } from "@/hooks/useScene";
import { addBlock, arduinoLines, drive, firstProgram, KINDS, MAT, MOST_BLOCKS, poseAt, pythonLines, removeBlock, REPEAT, setRepeat, setValue, trail } from "@/lib/blockProgram";
import styles from "./BlockStudio.module.css";

const load = () => import("@/lib/scene3d/mat").then((m) => m.mountMat);
const TABS = ["blocks", "python", "arduino"];
const START = { ...MAT.start, index: -1, light: false, far: 0, done: false };
const calmNow = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** The white number field of a block, with less and more. */
function NumberField({ value, name, limits, text, onChange }) {
  const button = (label, icon, by, stop) => (
    <button type="button" aria-label={`${label}: ${name}`} aria-disabled={stop} onClick={() => { if (!stop) onChange(value + by); }}>
      <Glyph icon={icon} tone="inherit" strokeWidth={2.5} />
    </button>
  );
  return (
    <span className={styles.number}>
      {button(text.less, Minus, -limits.step, value <= limits.min)}
      <output>{value}</output>
      {button(text.more, Plus, limits.step, value >= limits.max)}
    </span>
  );
}

/** The blocks of the app: "when start" around "repeat" around the list. */
function Blocks({ program, running, text, onChange }) {
  const { words } = text;
  return (
    <>
      <div className={styles.program}>
        <div className={styles.wrap} data-group="start">
          <p className={styles.cap}>{words.start[0]}</p>
          <div className={styles.wrap} data-group="control">
            <p className={styles.cap}>
              <span>{words.repeat[0]}</span>
              <NumberField value={program.repeat} name={words.repeat[0]} limits={REPEAT} text={text} onChange={(n) => onChange(setRepeat(program, n))} />
              <span>{words.repeat[1]}</span>
            </p>
            <div className={styles.loop}>
              <span className={styles.do}>{words.do[0]}</span>
              <ol className={styles.list}>
                {program.blocks.map(({ id, kind, value }, i) => {
                  const [name, unit] = words[kind];
                  return (
                    <li key={id} className={styles.block} style={{ "--i": i }} data-group={KINDS[kind].group} data-running={running === id || undefined}>
                      <span>{name}</span>
                      {value !== undefined && <NumberField value={value} name={name} limits={KINDS[kind]} text={text} onChange={(n) => onChange(setValue(program, id, n))} />}
                      {unit && <span>{unit}</span>}
                      <button type="button" className={styles.remove} aria-label={`${text.remove}: ${name} ${value ?? ""}`.trim()} onClick={() => onChange(removeBlock(program, id))}>
                        <Glyph icon={X} tone="inherit" strokeWidth={2.25} />
                      </button>
                    </li>
                  );
                })}
                {!program.blocks.length && <li className={styles.empty}>{text.empty}</li>}
              </ol>
            </div>
            <div className={styles.foot} />
          </div>
          <div className={styles.foot} />
        </div>
      </div>
      <div className={styles.add} role="group" aria-label={text.add}>
        <p>{text.add}</p>
        {Object.entries(KINDS).map(([kind, { group }]) => (
          <button key={kind} type="button" data-group={group} disabled={program.blocks.length >= MOST_BLOCKS} onClick={() => onChange(addBlock(program, kind))}>
            <Glyph icon={Plus} tone="inherit" strokeWidth={2.5} /> {words[kind][0]}
          </button>
        ))}
      </div>
    </>
  );
}

// The colours of the app's code: words of the language and numbers.
const WORDS = /\b(def|for|in|pass|void|long|HIGH)\b|\b(\d+)\b/g;
function coloured(line) {
  const parts = [];
  let from = 0;
  for (const m of line.matchAll(WORDS)) {
    parts.push(line.slice(from, m.index), <span key={m.index} className={m[1] ? styles.word : styles.digit}>{m[0]}</span>);
    from = m.index + m[0].length;
  }
  return [...parts, line.slice(from)];
}

function Code({ lines, running, label, note }) {
  return (
    <>
      <pre className={styles.code} tabIndex={0} aria-label={label}>
        <code>{lines.map(({ text, id }, i) => <span key={i} className={styles.line} data-running={(id && running === id) || undefined}>{coloured(text)}{"\n"}</span>)}</code>
      </pre>
      {note && <p className={styles.note}>{note}</p>}
    </>
  );
}

/** The mat seen from above, for devices that cannot draw the 3D one. */
function FlatMat({ pose, line }) {
  const { width, height, target } = MAT;
  return (
    <svg viewBox={`0 0 ${width} ${height}`} className={styles.flat} aria-hidden="true" focusable="false">
      <path className={styles.grid} d={[...Array.from({ length: 11 }, (_, i) => `M${(i + 1) * 10} 0V${height}`), ...Array.from({ length: 8 }, (_, i) => `M0 ${(i + 1) * 10}H${width}`)].join("")} />
      <circle cx={target.x} cy={target.y} r="7.5" className={styles.ring} />
      <circle cx={target.x} cy={target.y} r="4.5" className={styles.dot} />
      <polyline points={line.map((p) => p.join()).join(" ")} className={styles.trail} />
      <g transform={`translate(${pose.x} ${pose.y}) rotate(${pose.angle})`} data-testid="robot">
        <path d="M-6 -8.5h8v3h-8zM-6 5.5h8v3h-8z" className={styles.wheel} />
        <path d="M-9 -5.5H4L8.5 -3V3L4 5.5H-9z" className={styles.body} data-light={pose.light || undefined} />
        <path d="M-2.5 -2.5h5v5h-5z" className={styles.wheel} />
      </g>
    </svg>
  );
}

/** Blocks on one side, the robot that does what they say on the other. */
export default function BlockStudio({ text }) {
  const id = useId();
  const [program, setProgram] = useState(firstProgram);
  const [tab, setTab] = useState("blocks");
  const [status, setStatus] = useState("ready");
  const [running, setRunning] = useState(null); // the block that is running
  const [on, setOn] = useState(false);
  const [flat, setFlat] = useState({ pose: START, line: [] });
  const stage = useRef(null);
  const seen = useRef(true);
  const plan = useMemo(() => drive(program), [program]);

  const { canvasRef, scene, state: view } = useScene(load, { options: { get calm() { return calmNow(); } } });

  useEffect(() => {
    const watch = new IntersectionObserver((changes) => { seen.current = changes.at(-1).isIntersecting; });
    watch.observe(stage.current);
    return () => watch.disconnect();
  }, []);

  // One clock drives everything: the robot, its path, the marked block and the marked line.
  useEffect(() => {
    if (!on) return undefined;
    const calm = calmNow();
    let frame = 0, last = 0, clock = calm ? 0 : -0.45, block = null, joy = false;
    const tick = (now) => {
      frame = requestAnimationFrame(tick);
      const gap = last ? Math.min((now - last) / 1000, 0.05) : 0;
      last = now;
      if (!seen.current) return; // it waits while nobody can see it
      clock += gap;
      let pose = poseAt(plan, clock);
      // With "reduce motion" it does not glide: it stands at the end of each step.
      if (calm && pose.index >= 0) { const { to, light, far } = plan.steps[pose.index]; pose = { ...pose, ...to, light, far }; }
      const line = trail(plan, pose), reached = plan.reached !== null && clock >= plan.reached;
      if (scene) scene.show({ pose, trail: line, joy: reached ? clock - plan.reached : -1, running: !pose.done });
      else setFlat({ pose, line });
      const next = pose.index < 0 ? null : plan.steps[pose.index].id;
      if (next !== block) { block = next; setRunning(next); }
      if (reached && !joy) { joy = true; setStatus("target"); }
      if (pose.done) {
        cancelAnimationFrame(frame);
        setOn(false);
        if (!joy) setStatus(plan.ending);
      }
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [on, plan, scene]);

  const run = () => { setStatus("moving"); setOn(true); };
  const stop = () => { setStatus("stopped"); setOn(false); setRunning(null); scene?.show({ running: false, pose: scene.pose() }); };
  /** Another program: the robot goes back to its start. */
  const change = (next) => {
    setProgram(next);
    setOn(false);
    setRunning(null);
    setStatus("ready");
    if (scene) scene.show({ pose: START, trail: [], joy: -1, running: false }); else setFlat({ pose: START, line: [] });
  };
  const tabKeys = (e) => {
    const by = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (!by) return;
    e.preventDefault();
    const next = TABS[(TABS.indexOf(tab) + by + TABS.length) % TABS.length];
    setTab(next);
    document.getElementById(`${id}-${next}`).focus();
  };

  return (
    <div className={styles.studio}>
      <div className={styles.side}>
        <div className={styles.tabs} role="tablist" aria-label={text.tabsLabel} onKeyDown={tabKeys}>
          {TABS.map((name) => (
            <button key={name} id={`${id}-${name}`} type="button" role="tab" aria-selected={tab === name} aria-controls={`${id}-panel`} tabIndex={tab === name ? 0 : -1} onClick={() => setTab(name)}>{text.tabs[name]}</button>
          ))}
        </div>
        <div id={`${id}-panel`} role="tabpanel" aria-labelledby={`${id}-${tab}`} className={styles.panel}>
          {tab === "blocks" && <Blocks program={program} running={running} text={text} onChange={change} />}
          {tab === "python" && <Code lines={pythonLines(program)} running={running} label={text.tabs.python} />}
          {tab === "arduino" && <Code lines={arduinoLines(program)} running={running} label={text.tabs.arduino} note={text.arduinoNote} />}
        </div>
      </div>

      <div className={styles.stage} ref={stage}>
        <div className={styles.bar}>
          <button type="button" className={styles.run} data-on={on || undefined} onClick={on ? stop : run}>
            <Glyph icon={on ? Square : Play} tone="inherit" fill="currentColor" /> {on ? text.stop : text.run}
          </button>
          <button type="button" className={styles.reset} onClick={() => change(firstProgram())}><Glyph icon={RotateCcw} tone="inherit" strokeWidth={2} /> {text.reset}</button>
          <p className={styles.status} role="status" data-status={status}>{text.status[status]}</p>
        </div>
        <div className={styles.mat} data-scene={view} role="img" aria-label={text.alt}>
          <canvas ref={canvasRef} className={styles.canvas} aria-hidden="true" />
          {view === "still" && <FlatMat {...flat} />}
        </div>
      </div>
    </div>
  );
}
