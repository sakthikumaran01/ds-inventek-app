"use client";

import { useEffect, useRef, useState } from "react";
import { Play, RotateCcw, Square } from "lucide-react";
import Glyph from "@/components/ui/Glyph";
import { useScene } from "@/hooks/useScene";
import { createControls, findPad, padBoost } from "@/lib/arenaControls";
import { COUNT, score, SECONDS } from "@/lib/arenaGame";
import styles from "./SportsGame.module.css";

const load = () => import("@/lib/scene3d/arena").then((m) => m.mountArena);
const calmNow = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const REACH = 0.62; // how far the thumb goes, in halves of the stick's base

/** A result from lib/arenaGame.js as a sentence: numbers go between the parts of the text. */
export function resultText(end, { key, values }) {
  const text = end[key];
  return Array.isArray(text) ? text.map((part, i) => part + (values[i] ?? "")).join("") : text;
}

const before = (mode) => ({ phase: "ready", count: 0, left: SECONDS[mode], score: score({ mode, goals: 0, gate: 0, rival: { health: 100 } }), you: 100, rival: 100, result: null });
const now = (game) => ({
  phase: game.phase,
  count: game.phase === "count" ? Math.ceil((COUNT - game.clock) / (COUNT / 3)) : 0,
  left: Math.ceil(game.left), score: score(game), you: game.you.health, rival: game.rival.health, result: game.result,
});

/** The drawn controller. It moves with the real one, with the keys, or it is the thing to drive with. */
function Controller({ text, controls, view, playing }) {
  const hold = (e) => {
    const box = e.currentTarget.firstChild.getBoundingClientRect(), half = box.width / 2;
    controls.stick((e.clientX - box.left - half) / (half * REACH), (e.clientY - box.top - half) / (half * REACH));
  };
  const free = () => controls.stick(0, 0);
  const boost = (on) => (e) => { if (on) e.currentTarget.setPointerCapture?.(e.pointerId); controls.button(on); };
  return (
    <div ref={view} className={styles.pad} data-playing={playing || undefined}>
      <svg viewBox="0 0 480 230" className={styles.shell} aria-hidden="true" focusable="false">
        <path className={styles.back} d="M132 26c26-9 50-4 66 6h84c16-10 40-15 66-6 58 18 104 108 104 158 0 28-16 42-38 40-30-3-48-44-86-44H152c-38 0-56 41-86 44-22 2-38-12-38-40 0-50 46-140 104-158Z" />
        <path className={styles.front} d="M132 18c26-9 50-4 66 6h84c16-10 40-15 66-6 58 18 104 108 104 158 0 28-16 42-38 40-30-3-48-44-86-44H152c-38 0-56 41-86 44-22 2-38-12-38-40 0-50 46-140 104-158Z" />
        <rect className={styles.face} x="203" y="52" width="74" height="44" rx="12" />
        <path className={styles.lines} d="M210 122h60M218 134h44" />
      </svg>
      <svg viewBox="0 0 480 230" className={styles.eyes} aria-hidden="true" focusable="false"><path d="M219 71a5 5 0 0 1 5-5h5a5 5 0 0 1 5 5v6a5 5 0 0 1-5 5h-5a5 5 0 0 1-5-5zM246 71a5 5 0 0 1 5-5h5a5 5 0 0 1 5 5v6a5 5 0 0 1-5 5h-5a5 5 0 0 1-5-5z" /></svg>
      <div
        className={styles.zone}
        onPointerDown={(e) => { if (e.button) return; e.currentTarget.setPointerCapture?.(e.pointerId); hold(e); }}
        onPointerMove={(e) => { if (e.buttons || e.pointerType === "touch") hold(e); }}
        onPointerUp={free} onPointerCancel={free} onLostPointerCapture={free}
        data-testid="stick" aria-hidden="true"
      >
        <span className={styles.base}><span className={styles.stick}>{text.stick}</span></span>
      </div>
      <button type="button" className={styles.boost} onPointerDown={boost(true)} onPointerUp={boost(false)} onPointerCancel={boost(false)} onLostPointerCapture={boost(false)} onContextMenu={(e) => e.preventDefault()}>
        {text.boost}
      </button>
    </div>
  );
}

/** The four events, the arena with its score board, and the controller below it. */
export default function SportsGame({ text, still }) {
  const [mode, setMode] = useState(text.modes[0].id);
  const [board, setBoard] = useState(() => before(text.modes[0].id));
  const [pad, setPad] = useState(false);
  const [controls] = useState(createControls);
  const field = useRef(null), arena = useRef(null), view = useRef(null), button = useRef(null), shown = useRef(""), held = useRef(true);

  const { canvasRef, scene, state } = useScene(load, {
    options: {
      get calm() { return calmNow(); },
      controls,
      onFrame(game, input) {
        const next = now(game), key = JSON.stringify(next), drawn = view.current;
        if (key !== shown.current) { shown.current = key; setBoard(next); }
        if (!drawn) return;
        const live = game.phase === "play" || game.phase === "count";
        drawn.style.setProperty("--x", live ? input.x.toFixed(3) : 0);
        drawn.style.setProperty("--y", live ? input.y.toFixed(3) : 0);
        drawn.toggleAttribute("data-boost", live && input.boost);
      },
    },
  });

  const { phase, result } = board;
  const busy = phase === "count" || phase === "play" || phase === "over";
  const { name, goal } = text.modes.find(({ id }) => id === mode);

  /** Nothing is pressed any more: the game and the drawn controller are at rest. */
  const rest = () => {
    controls.clear();
    shown.current = "";
    view.current?.removeAttribute("style");
    view.current?.removeAttribute("data-boost");
  };
  const start = () => {
    if (!scene) return;
    rest();
    scene.start();
    arena.current.focus({ preventScroll: true });
    field.current.scrollIntoView?.({ block: "nearest", behavior: calmNow() ? "auto" : "smooth" });
  };
  const leave = () => {
    rest();
    scene?.leave();
    setBoard(before(mode));
  };
  const choose = (id) => {
    rest();
    setMode(id);
    setBoard(before(id));
    scene?.choose(id);
  };

  // The keys belong to the game only while it runs. Escape gives them back.
  useEffect(() => {
    if (!busy) return undefined;
    const drive = (isDown) => (e) => {
      if (isDown && e.key === "Escape") { e.preventDefault(); leave(); return; }
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (controls.key(e.code, isDown)) e.preventDefault();
    };
    const down = drive(true), up = drive(false);
    const seen = new IntersectionObserver((changes) => { if (!changes.at(-1).isIntersecting) leave(); });
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    window.addEventListener("blur", controls.clear);
    seen.observe(arena.current);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
      window.removeEventListener("blur", controls.clear);
      seen.disconnect();
    };
  });

  // When the game is over or stopped, the focus goes from the arena to its button.
  useEffect(() => { if (!busy && document.activeElement === arena.current) button.current?.focus({ preventScroll: true }); }, [busy]);

  // A real game controller: say that it is there. Its lower button also starts, but only
  // when it is pressed anew: not while it is still held from the game before.
  useEffect(() => {
    const look = () => { const found = findPad(); held.current = Boolean(found && padBoost(found)); setPad(Boolean(found)); };
    look();
    window.addEventListener("gamepadconnected", look);
    window.addEventListener("gamepaddisconnected", look);
    return () => { window.removeEventListener("gamepadconnected", look); window.removeEventListener("gamepaddisconnected", look); };
  }, []);
  useEffect(() => { if (busy) held.current = true; }, [busy]);
  useEffect(() => {
    if (!pad || busy || !scene) return undefined;
    const watch = setInterval(() => {
      const found = findPad(), isDown = Boolean(found && padBoost(found)), box = arena.current.getBoundingClientRect();
      if (isDown && !held.current && box.top < window.innerHeight * 0.7 && box.bottom > window.innerHeight * 0.3) start();
      held.current = isDown;
    }, 60);
    return () => clearInterval(watch);
  });

  const war = mode === "war", ended = result && resultText(text.end[mode], result);
  return (
    <div className={styles.game}>
      <div className={styles.modes} role="group" aria-label={text.choose}>
        {text.modes.map((m) => <button key={m.id} type="button" aria-pressed={m.id === mode} onClick={() => choose(m.id)}>{m.name}</button>)}
      </div>

      <div ref={field} className={styles.field} data-busy={busy || undefined}>
        <div ref={arena} className={styles.arena} data-scene={state} data-phase={phase} tabIndex={-1} role="group" aria-label={`${text.title}: ${name}`}>
          <canvas ref={canvasRef} className={styles.canvas} role="img" aria-label={text.alt} aria-hidden={state === "still" || undefined} />
          {state === "still" && (
            <>
              <div className={`${styles.still} ${still}`} role="img" aria-label={text.alt} />
              {/* No game here: the events can still be read, and nothing looks like a button that starts one. */}
              <div className={styles.middle}>
                <p className={styles.say} role="status">{goal}</p>
                <p className={styles.sorry}>{text.noGraphics}</p>
              </div>
            </>
          )}
          {state !== "still" && (
            <>
              <div className={styles.board}>
                <p className={styles.side} data-side="you">{text.you}{war && <span className={styles.power}><span style={{ "--k": board.you / 100 }} /></span>}</p>
                <p className={styles.score}><span>{text.score[mode]}</span> <strong key={board.score}>{board.score}</strong></p>
                <p className={styles.time} data-late={(phase === "play" && board.left <= 5) || undefined}><strong>{board.left}</strong> <span>{text.seconds}</span></p>
                <p className={styles.side} data-side="rival">{text.rival}{war && <span className={styles.power}><span style={{ "--k": board.rival / 100 }} /></span>}</p>
              </div>
              {phase === "count" && <p key={board.count} className={styles.count} aria-hidden="true">{board.count}</p>}
              {phase === "play" && board.left > SECONDS[mode] - 1 && <p className={styles.count} data-go="" aria-hidden="true">{text.go}</p>}
              <div className={styles.middle} data-busy={phase === "count" || phase === "play" || undefined}>
                <p className={styles.say} role="status">{ended || (busy ? "" : goal)}</p>
                {!busy && (
                  <button ref={button} type="button" className={styles.start} disabled={state !== "on"} onKeyDown={(e) => { if (e.repeat) e.preventDefault(); }} onClick={start}>
                    <Glyph icon={result ? RotateCcw : Play} tone="inherit" {...(result ? { strokeWidth: 2.5 } : { fill: "currentColor" })} /> {state === "on" ? (result ? text.again : text.start) : text.loading}
                  </button>
                )}
              </div>
              {busy && <button type="button" className={styles.stop} onClick={() => { arena.current.focus({ preventScroll: true }); leave(); }}><Glyph icon={Square} tone="inherit" fill="currentColor" /> {text.stop}</button>}
            </>
          )}
        </div>
        {state !== "still" && <Controller text={text} controls={controls} view={view} playing={busy} />}
      </div>

      {state !== "still" && (
        <p className={styles.help} role="status">
          {pad ? text.pad : <><span className={styles.keys}>{text.keys}</span> <span className={styles.touch}>{text.touch}</span></>}
        </p>
      )}
    </div>
  );
}
