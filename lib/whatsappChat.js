// Without data, so the browser gets only the topics it is handed (see WHATSAPP_CHAT).

export function chatHref({ number }, message) {
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}

export function chatMessage({ topics }, path) {
  return `Hi DS Inventek, I'd like to know more about ${topics[path] || "your robotics classes and school labs"}.`;
}
