// felahvakti.com: how many times the site was opened. Each day is a pointed window, its height is the count.
const ZONE = "Europe/Istanbul", API = "https://abacus.jasoncameron.dev/info/felahvakti.com/", KEEP = 28;
const P = (light, dark) => ({ light, dark });
const DAY = 86400000;
const dayAt = (year, month, day) => Date.UTC(year, month - 1, day) / DAY;
const FORMATS = new Map(), formatOf = (locale, options) => { const key = locale + JSON.stringify(options); if (!FORMATS.has(key)) FORMATS.set(key, new Intl.DateTimeFormat(locale, options)); return FORMATS.get(key); };
const dayOf = (when, zone) => {
  if (typeof when === "string" && /^\d{4}-\d{2}-\d{2}([T ][\d:.]+)?$/.test(when)) return dayAt(+when.slice(0, 4), +when.slice(5, 7), +when.slice(8, 10));
  if (typeof when === "number" && Math.abs(when) < 1e7) return when;
  const date = new Date(typeof when === "number" && when >= 1e9 && when < 4e9 ? when * 1000 : when ?? NaN), p = {};
  if (isNaN(date)) return NaN;
  for (const { type, value } of formatOf("en-US", { timeZone: zone, year: "numeric", month: "numeric", day: "numeric" }).formatToParts(date)) p[type] = +value;
  return dayAt(p.year, p.month, p.day);
};
const sayDay = (day, locale, options = { weekday: "short", month: "short", day: "numeric" }) => formatOf(locale, { ...options, timeZone: "UTC" }).format(new Date(day * DAY));
const FIRST = dayAt(2027, 1, 1);   // the counter's first day
const iso = day => new Date(day * DAY).toISOString().slice(0, 10);
const say = n => String(n).replace(/\B(?=(\d{3})+$)/g, ".");                       // 1.234
const brief = n => (n < 1000 ? String(n) : n < 99500 ? String(Math.round(n / 100) / 10).replace(".", ",") + "B" : Math.round(n / 1000) + "B");

const FULL = { maxWidth: "infinity", maxHeight: "infinity" };
const GROUND = P("#0B6B5B", "#07332C"), INK = "#FFFFFF", GRAY = P("#DCEDE9", "#B9CDC8"), GOLD = P("#FFD978", "#F6CB63"), DIM = "#FFFFFF59";
const t = (s, font, weight, o = {}) => Text(String(s), { font, weight, color: INK, lineLimit: 1, ...o });
const second = (s, font = 15, o = {}) => t(s, font, "regular", { color: GRAY, ...o });

async function read(name) {
  const r = await fetch(API + name);
  if (!r.ok) throw new Error("HTTP " + r.status + " for the visit count: " + (await r.text()).slice(0, 200));
  const v = (await r.json()).value;
  if (typeof v !== "number") throw new Error("No value in the visit count");
  return Math.max(0, v);   // -1: nobody came on that day
}

function facts(ctx) {
  const s = ctx.state, today = dayOf(ctx.now, ZONE), at = day => s.log[iso(day)] ?? 0, known = s.total !== null;
  const week = Array.from({ length: 7 }, (_, i) => today - 6 + i), month = Array.from({ length: KEEP }, (_, i) => today - KEEP + 1 + i);
  const top = month.reduce((a, d) => (at(d) > at(a) ? d : a), today);
  return { today, at, known, week, month, top, n: at(today), yesterday: today > FIRST ? at(today - 1) : null, sum: week.reduce((a, d) => a + at(d), 0), total: Math.max(s.total ?? 0, at(today)) };
}

// A pointed window, as high as its day's count. A day with no visit is a low, pale one.
const pane = (w, h, fill, accentable) => { const k = Math.min(1, w * 0.95 / h); return Path({ d: [["M", 0, 1], ["L", 0, k], ["Q", 0.06, k * 0.42, 0.5, 0], ["Q", 0.94, k * 0.42, 1, k], ["L", 1, 1], ["Z"]], width: w, height: h, fill, accentable }); };
function windows(f, { width, height, w, days = "short", counts = false }) {
  const max = Math.max(1, ...f.week.map(f.at));
  return HStack({ spacing: 0, width }, f.week.map((d, i) => {
    const v = f.at(d), now = d === f.today, name = sayDay(d, "tr", { weekday: "long" });
    return [i ? Spacer({ minLength: 0 }) : null, VStack({ spacing: 4, width: counts ? 36 : w },
      ZStack({ align: "bottom", width: counts ? 36 : w, height: height + (counts ? 20 : 0), frameAlign: "bottom" }, VStack({ spacing: 4 },
        counts ? t(brief(v), 13, now ? "semibold" : "regular", { color: now ? INK : GRAY, hidden: d < FIRST, fixedSize: true }) : null,
        pane(w, v > 0 ? Math.max(w, v / max * height) : w * 0.95, v > 0 ? (now ? GOLD : P("#8FD0C2", "#5FA698")) : now ? GOLD : DIM, now))),
      days ? t(sayDay(d, "tr", { weekday: days }), 13, now ? "semibold" : "regular", { color: now ? INK : GRAY, fixedSize: true, label: name + ", " + v + " giriş" }) : null)];
  }));
}
const refresh = () => Button({ action: "refresh" }, Icon("arrow-clockwise", { label: "Yenile", font: 17, color: GRAY, width: 32, height: 32, frameAlign: "topTrailing" }));

widget = {
  layout: 2,
  initialState: { total: null, log: {}, closed: FIRST - 1 },   // closed: the last day whose count is final
  refreshMinutes: 30,
  async load(ctx) {
    const s = ctx.state, today = dayOf(Date.now(), ZONE), from = Math.max(FIRST, s.closed + 1, today - 19), days = [];
    for (let d = Math.min(from, today); d <= today; d++) days.push(d);
    const [total, ...counts] = await Promise.all([read("toplam"), ...days.map(d => read("g" + iso(d)))]);
    const log = { ...s.log };
    days.forEach((d, i) => { log[iso(d)] = counts[i]; });
    s.log = Object.fromEntries(Object.entries(log).filter(([k]) => dayOf(k, ZONE) > today - KEEP));
    s.total = total;
    s.closed = today - 1;
  },
  timeline(ctx) { const next = dayOf(ctx.now, ZONE) + 1; return [0, 1, 2].map(i => ({ at: (next + i) * DAY - 3 * 3600000 + 1000, state: {} })); },   // midnight in Turkey, UTC+3 all year
  actions: { async refresh(ctx) { await widget.load(ctx); } },
  leftOut: { small: ["refresh"] },
  render(ctx) {
    const f = facts(ctx), fam = ctx.family, num = n => (f.known && n !== null ? say(n) : "–");
    const root = { containerBackground: { linear: [GROUND, GROUND] }, tint: GOLD, color: INK, design: "rounded", lineGap: 3, padding: 4, align: "leading", spacing: 0, ...FULL };
    const hero = (label, font) => VStack({ align: "leading", spacing: 2 }, second(label), t(num(f.n), font, "bold", { contentTransition: "numericText", accentable: true, minScale: 0.6 }));
    const gap = Spacer({ minLength: 8 });
    if (fam === "small") return VStack(root, hero("Bugünkü giriş", 34), second("Toplam " + num(f.total), 13, { minScale: 0.8 }), gap, windows(f, { width: 122, height: 32, w: 13, days: false }));
    if (fam === "medium") return HStack({ ...root, align: "top", spacing: 16 },
      VStack({ align: "leading", spacing: 0, width: 118, maxHeight: "infinity", frameAlign: "topLeading" }, hero("Bugünkü giriş", 48), gap, VStack({ align: "leading", spacing: 8 }, second("Dün " + num(f.yesterday)), second("Toplam " + num(f.total), 15, { minScale: 0.8 }))),
      VStack({ align: "trailing", spacing: 0, ...FULL }, refresh(), gap, windows(f, { width: ctx.width - 174, height: 58, w: 14, days: "narrow" })));
    const row = (name, value, height) => HStack({ height, maxWidth: "infinity" }, second(name), Spacer(), t(value, 15, "semibold", { contentTransition: "numericText" }));
    const head = HStack({ align: "top", maxWidth: "infinity" }, hero("Siteye bugünkü giriş", 48), Spacer(), refresh());
    const rows = (h, all) => VStack({ spacing: 0 }, row("Dün", num(f.yesterday), h), row("Son 7 gün", num(f.sum), h),
      all ? row("En kalabalık gün", f.at(f.top) > 0 ? sayDay(f.top, "tr", { day: "numeric", month: "long" }) + ", " + say(f.at(f.top)) : "–", h) : null, row("Toplam", num(f.total), h));
    const most = Math.max(1, f.at(f.top));
    const dots = columns => VStack({ align: "leading", spacing: 8, maxWidth: "infinity" }, second("Son 4 hafta", 13),
      Dots({ data: f.month.map(d => (f.at(d) > 0 ? Math.max(0.3, f.at(d) / most) : 0)), columns, ...(columns === 7 ? { height: 132, width: 238 } : { maxWidth: "infinity" }), gap: 0.3, shape: "rounded", color: GOLD, empty: "#FFFFFF2E", today: KEEP - 1, label: "Son 4 haftanın girişleri" }));
    if (fam === "extraWide") { const half = (ctx.width - 40 - 32) / 2;
      return HStack({ ...root, spacing: 32 }, VStack({ spacing: 0, align: "leading", width: half, maxHeight: "infinity" }, hero("Siteye bugünkü giriş", 48), gap, windows(f, { width: half, height: 180, w: 30, counts: true })),
        VStack({ spacing: 0, width: half, maxHeight: "infinity" }, HStack({ align: "top", maxWidth: "infinity" }, t("Özet", 17, "semibold"), Spacer(), refresh()), rows(44, true), gap, dots(14))); }
    if (fam === "extraLarge") return VStack(root, head, gap, windows(f, { width: ctx.width - 40, height: 90, w: 28, counts: true }), gap, rows(28, true), gap, dots(7));
    return VStack(root, head, gap, windows(f, { width: ctx.width - 40, height: 100, w: 28, counts: true }), gap, rows(24, false));
  },
  extraWide: ctx => widget.render(ctx),
  lockScreen: {
    circular: ctx => { const f = facts(ctx); return VStack({ spacing: 0 }, Text("Site", { font: 13 }), Text(f.known ? brief(f.n) : "–", { font: 20, weight: "bold", lineLimit: 1, minScale: 0.6 })); },
    rectangular: ctx => { const f = facts(ctx); return VStack({ align: "leading", spacing: 0, maxWidth: "infinity", frameAlign: "leading" },
      Text("Siteye giriş", { font: 15, weight: "semibold" }), Text(f.known ? "Bugün " + brief(f.n) + (f.yesterday === null ? "" : ", dün " + brief(f.yesterday)) : "Bugün –", { font: 15, lineLimit: 1 }), Text("Toplam " + (f.known ? say(f.total) : "–"), { font: 15, lineLimit: 1 })); },
    inline: ctx => { const f = facts(ctx); return Text(f.known ? "Bugün " + say(f.n) + " site girişi" : "Site girişi –"); },
  },
};
