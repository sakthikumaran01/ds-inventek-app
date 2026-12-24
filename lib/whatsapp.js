import { chatHref, chatMessage } from "./whatsappChat";
import content from "@/data/content.json";

/** What the header and corner buttons need; passed to them by app/layout.jsx. */
export const WHATSAPP_CHAT = {
  number: content.company.whatsappNumber,
  topics: {
    "/courses": "the robotics courses",
    "/services": "robotics for our school",
    "/careers": "working at DS Inventek",
    "/products": "DS SimBoard and DS Block Code",
    "/success-stories": "how my child can start",
    [`/courses/${content.roboticsSports.slug}`]: content.roboticsSports.title,
    ...Object.fromEntries(content.courses.list.map((c) => [`/courses/${c.id}`, c.shortName])),
    ...Object.fromEntries(content.services.list.map((s) => [`/services/${s.id}`, s.title])),
  },
};

/** A WhatsApp chat link with the message already typed. */
export const whatsappHref = (message) => chatHref(WHATSAPP_CHAT, message);

/** The first message for a page. */
export const whatsappMessage = (path) => chatMessage(WHATSAPP_CHAT, path);
