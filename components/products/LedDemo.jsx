"use client";

import { useState } from "react";
import { useScriptsReady } from "@/hooks/useBrowser";
import { LED, ledCurrent, ledState } from "@/lib/ledDemo";
import styles from "./LedDemo.module.css";

// The colour code printed on a real 100 Ω resistor: brown, black, brown, gold.
const BANDS = ["#8A5A2B", "#14110F", "#8A5A2B", "#D4AF37"];
const WIRE_PLUS = "M168 124 H206 V62 H250 M350 62 H414 V266 H466";
const WIRE_MINUS = "M502 266 V296 H206 V196 H168";
const milliamps = (n) => `${n} mA`;

function Circuit({ volts, current, state, change }) {
  const burnt = state === "burnt";
  return (
    <svg viewBox="0 0 640 330" className={styles.circuit} style={{ "--light": Math.min(1, current / LED.safeMilliamps) }} data-led={state} aria-hidden="true" focusable="false">
      <defs>
        <radialGradient id="led-glow">
          <stop offset="0" className={styles.glowIn} />
          <stop offset="1" className={styles.glowOut} />
        </radialGradient>
        <radialGradient id="led-core">
          <stop offset="0" className={styles.coreIn} />
          <stop offset="1" className={styles.coreOut} />
        </radialGradient>
      </defs>

      <circle cx="484" cy="128" r="150" fill="url(#led-glow)" className={styles.glow} />

      {/* Wires, and the current moving through them for a few seconds after each change */}
      <path d={WIRE_PLUS} className={styles.wirePlus} />
      <path d={WIRE_MINUS} className={styles.wireMinus} />
      {current > 0 && (
        <g key={change} className={change ? styles.moving : undefined} style={{ "--speed": `${Math.max(0.35, 6 / current)}s` }}>
          <path d={WIRE_PLUS} className={styles.flow} />
          <path d={WIRE_MINUS} className={styles.flow} />
        </g>
      )}

      {/* Power supply */}
      <rect x="22" y="84" width="146" height="152" rx="16" className={styles.box} />
      <rect x="38" y="102" width="98" height="46" rx="8" className={styles.display} />
      <text x="87" y="134" className={styles.displayText}>{volts.toFixed(1)} V</text>
      <circle cx="87" cy="194" r="24" className={styles.knob} />
      <path d="M87 194 V176" className={styles.knobMark} style={{ transform: `rotate(${(volts / LED.maxVolts) * 270 - 135}deg)` }} />
      <text x="152" y="130" className={styles.sign}>+</text>
      <text x="152" y="202" className={styles.sign}>−</text>

      {/* Resistor */}
      <rect x="250" y="44" width="100" height="36" rx="13" className={styles.resistor} />
      {BANDS.map((color, i) => <rect key={i} x={[270, 288, 306, 330][i]} y="44" width="8" height="36" fill={color} />)}
      <text x="300" y="112" className={styles.partLabel}>100 Ω</text>

      {/* LED */}
      <path d="M466 206 V266 M502 206 V266" className={styles.legs} />
      <path d="M438 190 V122 a46 46 0 0 1 92 0 V190 Z" className={styles.dome} />
      <path d="M438 190 V122 a46 46 0 0 1 92 0 V190 Z" className={styles.domeLit} />
      <ellipse cx="484" cy="136" rx="42" ry="50" fill="url(#led-core)" className={styles.core} />
      <path d="M452 126 a34 34 0 0 1 20 -30" className={styles.shine} />
      <rect x="430" y="188" width="108" height="18" rx="6" className={styles.flange} />
      {burnt && (
        <g>
          <path d="M490 84 l-14 28 18 14 -16 34" className={styles.crack} />
          <circle cx="478" cy="66" r="9" className={styles.smoke} />
          <circle cx="494" cy="52" r="13" className={styles.smoke} />
          <circle cx="480" cy="32" r="17" className={styles.smoke} />
        </g>
      )}
    </svg>
  );
}

/**
 * One slider, one resistor, one LED. `text` holds the words (products.ledDemo in
 * content.json); `children` is the explanation and the table, plain HTML.
 */
export default function LedDemo({ text, children }) {
  const ready = useScriptsReady();
  const [volts, setVolts] = useState(LED.startVolts);
  // The current that burned the LED. A burnt LED stays dark until it is replaced.
  const [burntAt, setBurntAt] = useState(null);
  const [change, setChange] = useState(0);

  const burnt = burntAt !== null;
  const current = burnt ? 0 : ledCurrent(volts);
  const state = burnt ? "burnt" : ledState(current);
  // "The LED burned out: 21 mA is too much." The number goes between two texts.
  const message = burnt ? text.states.burnt.join(` ${burntAt} `) : text.states[state];

  const onVoltage = (e) => {
    const next = Number(e.target.value);
    setVolts(next);
    setChange((n) => n + 1);
    if (!burnt && ledState(ledCurrent(next)) === "burnt") setBurntAt(ledCurrent(next));
  };
  const reset = () => {
    setVolts(LED.startVolts);
    setBurntAt(null);
    setChange((n) => n + 1);
  };

  return (
    <div className={`theme-dark ${styles.demo}`} role="group" aria-labelledby="led-demo-title">
      <p className={styles.tag}>{text.label}</p>
      <h3 id="led-demo-title" className={styles.title}>{text.title}</h3>
      <p className={styles.text}>{text.text}</p>

      <div className={styles.stage}>
        <Circuit volts={volts} current={current} state={state} change={change} />

        <div className={styles.controls}>
          <div className={styles.readings}>
            <label htmlFor="led-voltage" className={styles.reading}>
              <span>{text.slider}</span>
              <strong>{volts.toFixed(1)} V</strong>
            </label>
            <div className={styles.reading}>
              <span>{text.current}</span>
              <strong data-testid="led-current">{milliamps(current)}</strong>
            </div>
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
            onChange={onVoltage}
            disabled={!ready}
            aria-valuetext={`${volts.toFixed(1)} volts. ${burnt ? "The LED is burnt out." : `Current ${current} milliamps.`}`}
          />

          <div className={styles.meter} data-led={state} aria-hidden="true">
            <span style={{ "--part": Math.min(1, (burntAt ?? current) / 40) }} />
            <em>{text.limit}</em>
          </div>

          <p className={styles.message} data-led={state} role="status">{message}</p>
          <button type="button" className="btn-ghost" onClick={reset} disabled={!ready}>{text.reset}</button>
          <noscript><p className={styles.text}>{text.noScript}</p></noscript>
        </div>
      </div>

      {children}
    </div>
  );
}
