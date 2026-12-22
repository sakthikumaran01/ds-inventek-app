"use client";

import { useRef } from "react";
import SliderControls from "@/components/ui/SliderControls";
import { useSlider } from "@/hooks/useSlider";

/**
 * A row of cards that scrolls sideways by touch, trackpad, arrow keys (once
 * focused) and the buttons. The cards are the children, so they stay plain
 * server-rendered HTML.
 */
export default function Slider({ className, trackClassName, label, prevLabel, nextLabel, children }) {
  const trackRef = useRef(null);
  const slider = useSlider(trackRef);

  return (
    <div className={className}>
      <div className={trackClassName} ref={trackRef} tabIndex={slider.canPrev || slider.canNext ? 0 : undefined} role="group" aria-label={label} data-reveal-row>
        {children}
      </div>
      <SliderControls slider={slider} prevLabel={prevLabel} nextLabel={nextLabel} />
    </div>
  );
}
