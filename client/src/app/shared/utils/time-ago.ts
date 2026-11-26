// How long ago a date was: "now", "5 minutes ago", "yesterday", "3 days ago".
// After 7 days: the date ("Nov 12, 2026"). In the language of the page;
// in Arabic with the digits 0 to 9, like the rest of the app
export function timeAgo(isoDate: string, lang: string) {
  const locale = lang === "ar" ? "ar-u-nu-latn" : lang;
  const date = new Date(isoDate);
  const minutes = Math.round((Date.now() - date.getTime()) / 60000);
  const hours = Math.round(minutes / 60);
  const days = Math.round(hours / 24);

  // numeric "auto": "yesterday", not "1 day ago"
  const relative = new Intl.RelativeTimeFormat(locale, { numeric: "auto" });

  if (minutes < 1) {
    return relative.format(0, "second");
  }
  if (minutes < 60) {
    return relative.format(-minutes, "minute");
  }
  if (hours < 24) {
    return relative.format(-hours, "hour");
  }
  if (days <= 7) {
    return relative.format(-days, "day");
  }
  return new Intl.DateTimeFormat(locale, { dateStyle: "medium" }).format(date);
}