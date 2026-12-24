"use client";

import { useEffect, useRef, useState } from "react";
import { useMotionAllowed, useScriptsReady } from "@/hooks/useBrowser";
import { useScene } from "@/hooks/useScene";
import { LED, ledCurrent, ledState, toVolts } from "@/lib/ledDemo";
import styles from "./LedDemo.module.css";

const load = () => import("@/lib/scene3d/bench").then((m) => m.mountBench);
// The knob turns 270°, the meter's needle 180°.
const TURN = 270 / LED.maxVolts;
const RINGS = { 100: ["#7a4a21", "#15120f", "#7a4a21"], 220: ["#c8281e", "#c8281e", "#7a4a21"], 470: ["#e9c51d", "#6d3fb0", "#7a4a21"] };

/** A point on the round meter; `k` from 0 (left) to 1 (right). */
const onArc = (k, r) => { const a = Math.PI * (1 - k); return `${(100 + Math.cos(a) * r).toFixed(1)} ${(100 - Math.sin(a) * r).toFixed(1)}`; };
const arc = (from, to, r) => `M${onArc(from, r)} A${r} ${r} 0 0 1 ${onArc(to, r)}`;

function Meter({ current, peak, text }) {
  const part = (n) => Math.min(1, n / LED.gauge), limit = part(LED.safeMilliamps);
  return (
    <svg viewBox="0 0 200 124" className={styles.meter} aria-hidden="true" focusable="false">
      <path d={arc(0, limit, 82)} className={styles.zoneSafe} />
      <path d={arc(limit, 1, 82)} className={styles.zoneDanger} />
      {Array.from({ length: 9 }, (_, i) => <path key={i} d={`M${onArc(i / 8, 70)} L${onArc(i / 8, i % 4 ? 66 : 60)}`} className={styles.tick} />)}
      <path d={`M${onArc(limit, 94)} L${onArc(limit, 58)}`} className={styles.limit} />
      <text x="22" y="119" className={styles.zoneText}>{text.safe}</text>
      <text x="178" y="119" className={styles.zoneText}>{text.danger}</text>
      {peak && <path d={`M${onArc(part(peak), 92)} L${onArc(part(peak), 72)}`} className={styles.peak} />}
      <g className={styles.needle} style={{ transform: `rotate(${part(current) * 180 - 90}deg)` }}><path d="M100 100 V32" /></g>
      <circle cx="100" cy="100" r="8" className={styles.hub} />
    </svg>
  );
}

/** The round knob on the power supply. The 3D scene draws it; this is the part one can touch and focus. */
function Knob({ volts, onTurn, place, label, disabled, valueText }) {
  const ref = useRef(null);
  const grip = useRef(null);
  const latest = useRef({ volts, onTurn });
  useEffect(() => { latest.current = { volts, onTurn }; });

  // The wheel turns the knob only when the visitor has moved the mouse onto it:
  // a knob that passes under the pointer while the page scrolls must not catch it.
  useEffect(() => {
    const el = ref.current;
    if (disabled || !el) return undefined;
    let armed = false;
    const arm = (e) => { if (e.movementX || e.movementY) armed = true; };
    const leave = () => { armed = false; };
    const wheel = (e) => {
      if (!armed || e.ctrlKey) return;
      e.preventDefault();
      const { volts: now, onTurn: turn } = latest.current;
      turn(now - Math.sign(e.deltaY) * (Math.abs(e.deltaY) > 40 ? 0.2 : 0.1));
    };
    el.addEventListener("pointermove", arm);
    el.addEventListener("pointerleave", leave);
    el.addEventListener("wheel", wheel, { passive: false });
    return () => { el.removeEventListener("pointermove", arm); el.removeEventListener("pointerleave", leave); el.removeEventListener("wheel", wheel); };
  }, [disabled]);

  const angle = (e) => {
    const box = ref.current.getBoundingClientRect();
    return (Math.atan2(e.clientX - box.x - box.width / 2, box.y + box.height / 2 - e.clientY) * 180) / Math.PI;
  };
  const down = (e) => {
    ref.current.setPointerCapture?.(e.pointerId);
    grip.current = { last: angle(e), volts };
  };
  const move = (e) => {
    if (!grip.current) return;
    const now = angle(e);
    // The shorter way round, so that crossing the bottom does not jump.
    const by = ((now - grip.current.last + 540) % 360) - 180;
    grip.current = { last: now, volts: Math.min(LED.maxVolts, Math.max(0, grip.current.volts + by / TURN)) };
    onTurn(grip.current.volts);
  };
  const keys = (e) => {
    const by = { ArrowUp: 0.1, ArrowRight: 0.1, ArrowDown: -0.1, ArrowLeft: -0.1, PageUp: 1, PageDown: -1, Home: -LED.maxVolts, End: LED.maxVolts }[e.key];
    if (!by) return;
    e.preventDefault();
    onTurn(volts + by);
  };

  return (
    <div
      ref={ref}
      role="slider"
      tabIndex={disabled ? -1 : 0}
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={LED.maxVolts}
      aria-valuenow={volts}
      aria-valuetext={valueText}
      aria-disabled={disabled}
      className={styles.knob}
      style={place && { left: `${place.x * 100}%`, top: `${place.y * 100}%`, width: `${place.r * 200}%` }}
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={() => { grip.current = null; }}
      onPointerCancel={() => { grip.current = null; }}
      onKeyDown={keys}
    />
  );
}

/**
 * One knob, three resistors, one LED. `text` holds the words (products.ledDemo in
 * content.json); `children` is the explanation and the table, plain HTML.
 */
export default function LedDemo({ text, children }) {
  const ready = useScriptsReady();
  const moves = useMotionAllowed();
  const [volts, setVolts] = useState(LED.startVolts);
  const [ohms, setOhms] = useState(LED.resistors[0]);
  // The current that burned the LED. A burnt LED stays dark until it is replaced.
  const [burntAt, setBurntAt] = useState(null);

  const burnt = burntAt !== null;
  const current = burnt ? 0 : ledCurrent(volts, ohms);
  const state = burnt ? "burnt" : ledState(current);
  const saved = state === "on" && volts === LED.maxVolts;
  // "The LED burned out: 21 mA is too much." The number goes between two texts.
  const message = burnt ? text.states.burnt.join(` ${burntAt} `) : saved ? text.states.saved.join(` ${current} `) : text.states[state];
  const valueText = `${volts.toFixed(1)} volts. ${burnt ? "The LED is burnt out." : `Current ${current} milliamps.`}`;

  const { canvasRef, scene, state: view } = useScene(load, { options: {
    get mono() { return getComputedStyle(document.documentElement).getPropertyValue("--font-mono") || "monospace"; },
    get calm() { return window.matchMedia("(prefers-reduced-motion: reduce)").matches; },
  } });
  const [knobAt, setKnobAt] = useState(null);
  useEffect(() => { scene?.set({ volts, ohms, milliamps: current, burnt, burntAt }); }, [scene, volts, ohms, current, burnt, burntAt]);
  useEffect(() => {
    if (!scene) return undefined;
    const size = new ResizeObserver(() => requestAnimationFrame(() => setKnobAt(scene.knob())));
    size.observe(canvasRef.current);
    return () => size.disconnect();
  }, [scene, canvasRef]);

  const show = (nextVolts, nextOhms, isBurnt) => {
    setVolts(nextVolts);
    setOhms(nextOhms);
    const milliamps = ledCurrent(nextVolts, nextOhms);
    setBurntAt(isBurnt ? burntAt : ledState(milliamps) === "burnt" ? milliamps : null);
  };
  const turn = (value) => { if (ready) show(toVolts(value), ohms, burnt); };

  return (
    <div className={`theme-dark ${styles.demo}`} role="group" aria-labelledby="led-demo-title">
      <div className={styles.stage}>
        <div className={styles.head}>
          <p className={styles.tag}>{text.label}</p>
          <h3 id="led-demo-title" className={styles.title}>{text.title}</h3>
          <p className={styles.text}>{text.text}</p>
        </div>

        <div className={styles.scene} data-scene={view} data-led={state} data-calm={!moves || undefined}>
          <div role="img" aria-label={text.alt} className={styles.view}>
            <canvas ref={canvasRef} className={styles.canvas} aria-hidden="true" />
          </div>
          <Knob volts={volts} onTurn={turn} place={knobAt} label={text.knob} disabled={!ready} valueText={valueText} />
        </div>

        <div className={styles.controls}>
          <div className={styles.top}>
            <p className={styles.current} data-led={state}>
              <span>{text.current}</span>
              <strong data-testid="led-current">{`${current} mA`}</strong>
            </p>
            <Meter current={current} peak={burntAt} text={text} />
          </div>

          <p className={styles.message} data-led={saved ? "saved" : state} role="status">{message}</p>

          <div>
            {/* The value stands outside the label, so the slider is called "Voltage" and not "Voltage 3.0 V". */}
            <div className={styles.label}>
              <label htmlFor="led-voltage">{text.slider}</label>
              <strong>{volts.toFixed(1)} V</strong>
            </div>
            <input
              id="led-voltage"
              type="range"
              className={styles.slider}
              style={{ "--at": volts / LED.maxVolts }}
              min="0"
              max={LED.maxVolts}
              step={LED.step}
              value={volts}
              onChange={(e) => turn(Number(e.target.value))}
              disabled={!ready}
              aria-valuetext={valueText}
            />
          </div>

          <fieldset className={styles.resistors} disabled={!ready}>
            <legend className={styles.label}>{text.resistorTitle}</legend>
            {LED.resistors.map((value) => (
              <label key={value}>
                {/* A new resistor on a burnt LED brings a new LED too. */}
                <input type="radio" name="led-resistor" value={value} checked={ohms === value} onChange={() => show(volts, value, false)} />
                <svg viewBox="0 0 60 20" aria-hidden="true" focusable="false">
                  <path d="M0 10H60" /><rect x="10" y="2" width="40" height="16" rx="7" />
                  {RINGS[value].map((color, i) => <path key={i} d={`M${20 + i * 7} 2V18`} style={{ stroke: color }} />)}
                </svg>
                <span>{value} Ω</span>
              </label>
            ))}
            <p>{text.resistorHint}</p>
          </fieldset>

          <button type="button" className={burnt ? "btn-primary" : "btn-ghost"} onClick={() => show(LED.startVolts, ohms, false)} disabled={!ready}>{text.reset}</button>
          <noscript><p className={styles.text}>{text.noScript}</p></noscript>
        </div>
      </div>

      {children}
    </div>
  );
}
