import { MALL } from "./catalog";

/** Live "open now" status for the mall (Dhaka time). */
export function openStatus(now = new Date()) {
  const dhaka = new Date(now.toLocaleString("en-US", { timeZone: "Asia/Dhaka" }));
  const day = dhaka.getDay();
  const mins = dhaka.getHours() * 60 + dhaka.getMinutes();
  const [oh, om] = MALL.open.split(":").map(Number);
  const [ch, cm] = MALL.close.split(":").map(Number);
  const open = oh * 60 + om,
    close = ch * 60 + cm;
  if (day === MALL.weeklyHoliday) return { open: false, label: "Closed today (Tuesday)", sub: "Opens Wednesday at 10 AM" };
  if (mins < open) return { open: false, label: "Opens at 10 AM", sub: "Today 10 AM – 9 PM" };
  if (mins >= close) return { open: false, label: "Closed now", sub: day + 1 === MALL.weeklyHoliday ? "Opens Wednesday at 10 AM" : "Opens tomorrow at 10 AM" };
  const left = close - mins;
  return { open: true, label: "Open now", sub: left <= 60 ? `Closes in ${left} min` : "Until 9 PM today" };
}

/** Day of the week in Dhaka (0 = Sunday). */
export const dhakaDay = (now = new Date()) => new Date(now.toLocaleString("en-US", { timeZone: "Asia/Dhaka" })).getDay();

export const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

/** "21:00" → "9 PM" */
export function fmtHour(hhmm: string) {
  const [h, m] = hhmm.split(":").map(Number);
  return `${h % 12 || 12}${m ? `:${String(m).padStart(2, "0")}` : ""} ${h < 12 ? "AM" : "PM"}`;
}
export const HOURS_LABEL = `${fmtHour(MALL.open)} – ${fmtHour(MALL.close)}`;
export const HOLIDAY_LABEL = DAYS[MALL.weeklyHoliday];
