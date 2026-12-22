import content from "@/data/content.json";

const TOPICS = {
  "/courses": "the robotics courses",
  "/services": "robotics for our school",
  "/careers": "working at DS Inventek",
  [`/courses/${content.roboticsSports.slug}`]: content.roboticsSports.title,
  ...Object.fromEntries(content.courses.list.map((c) => [`/courses/${c.id}`, c.shortName])),
  ...Object.fromEntries(content.services.list.map((s) => [`/services/${s.id}`, s.title])),
};

/** A WhatsApp chat link with the message already typed. */
export function whatsappHref(message) {
  return `https://wa.me/${content.company.whatsappNumber}?text=${encodeURIComponent(message)}`;
}

/** The first message for the page the visitor is on. */
export function whatsappMessage(path) {
  return `Hi DS Inventek, I'd like to know more about ${TOPICS[path] || "your robotics classes and school labs"}.`;
}
