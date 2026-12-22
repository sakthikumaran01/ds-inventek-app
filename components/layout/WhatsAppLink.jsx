"use client";

import content from "@/data/content.json";
import WhatsAppIcon from "@/components/ui/WhatsAppIcon";
import { trackEvent } from "@/lib/analytics";

const MESSAGE = "Hello, I'd like to get more information about DS Inventek robotics setups and courses.";
const HREF = `https://wa.me/${content.company.whatsappNumber}?text=${encodeURIComponent(MESSAGE)}`;

/** WhatsApp chat link used in the header and in the corner of wide screens. */
export default function WhatsAppLink({ className, location, children }) {
  return (
    <a
      href={HREF}
      target="_blank"
      rel="noopener noreferrer"
      className={className}
      aria-label="Chat with us on WhatsApp"
      onClick={() => trackEvent("whatsapp_click", { location })}
    >
      <WhatsAppIcon width="1.6em" height="1.6em" />
      {children}
    </a>
  );
}
