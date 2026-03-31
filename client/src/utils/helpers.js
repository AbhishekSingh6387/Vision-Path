export const formatPrice = (price) => {
  if (price === 0) return "Free";
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(price);
};

export const formatDate = (date) => {
  return new Intl.DateTimeFormat("en-IN", { year: "numeric", month: "short", day: "numeric" }).format(new Date(date));
};

export const formatDuration = (seconds) => {
  if (!seconds) return "N/A";
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  if (h > 0) return `${h}h ${m}m`;
  if (m > 0) return `${m}m ${s}s`;
  return `${s}s`;
};

export const truncateText = (text, length = 100) => {
  if (!text) return "";
  return text.length > length ? text.substring(0, length) + "..." : text;
};

export const getLevelColor = (level) => {
  const map = { beginner: "badge-success", intermediate: "badge-warning", advanced: "badge-error" };
  return map[level] || "badge-ghost";
};

export const getSubjectColor = (subject) => {
  const colors = [
    "text-primary", "text-secondary", "text-accent",
    "text-success", "text-warning", "text-info",
  ];
  const idx = subject?.charCodeAt(0) % colors.length || 0;
  return colors[idx];
};

export const timeAgo = (date) => {
  const now = new Date();
  const diff = now - new Date(date);
  const mins = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  if (hours < 24) return `${hours}h ago`;
  if (days < 7) return `${days}d ago`;
  return formatDate(date);
};
