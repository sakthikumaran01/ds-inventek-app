"use client";

import { usePathname } from "next/navigation";
import WhatsAppIcon from "@/components/ui/WhatsAppIcon";
import { chatHref, chatMessage } from "@/lib/whatsappChat";

/**
 * WhatsApp chat link used in the header and in the corner of wide screens. The
 * message names the page the visitor is on. `data-location` is read by
 * components/analytics/LinkEvents.jsx. `chat`: WHATSAPP_CHAT.
 */
export default function WhatsAppLink({ chat, className, location, children }) {
  const pathname = usePathname();
  return (
    <a
      href={chatHref(chat, chatMessage(chat, pathname))}
      target="_blank"
      rel="noopener noreferrer"
      className={className}
      aria-label="Chat with us on WhatsApp"
      data-location={location}
    >
      <WhatsAppIcon width="1.6em" height="1.6em" />
      {children}
    </a>
  );
}
