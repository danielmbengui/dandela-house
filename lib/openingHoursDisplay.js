/**
 * Affichage vitrine — `entities_opening_hours`.
 * `day_of_week` : 0 = tous les jours ; 1–7 = lundi→dimanche (ISO).
 */

const WEEKDAY_ISO_TO_KEY = Object.freeze({
  1: "mon",
  2: "tue",
  3: "wed",
  4: "thu",
  5: "fri",
  6: "sat",
  7: "sun",
});

function normalizeLang(locale = "fr") {
  const code = String(locale ?? "fr").trim().toLowerCase().slice(0, 2);
  if (code === "en" || code === "pt") return code;
  return "fr";
}

function parseDayOfWeek(row) {
  const raw = row?.day_of_week ?? row?.display_order;
  const n = Number.parseInt(String(raw ?? ""), 10);
  return Number.isFinite(n) ? n : -1;
}

function decimalHourToTime(value, fallback = "09:00") {
  const n = Number(value);
  if (!Number.isFinite(n)) return fallback;
  const hours = Math.min(23, Math.max(0, Math.floor(n)));
  const minutes = Math.min(59, Math.max(0, Math.round((n - hours) * 60)));
  return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`;
}

function normalizeTime(value, fallback = "09:00") {
  if (value == null || value === "") return fallback;
  const raw = String(value).trim();
  const match = raw.match(/^(\d{1,2}):(\d{2})$/);
  if (!match) return fallback;
  const hours = Math.min(23, Math.max(0, Number(match[1])));
  const minutes = Math.min(59, Math.max(0, Number(match[2])));
  return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`;
}

function timeOpenClose(row) {
  const open = normalizeTime(row?.time_open ?? decimalHourToTime(row?.opening_time));
  const close = normalizeTime(row?.time_close ?? decimalHourToTime(row?.closing_time));
  return { open, close };
}

function formatClock(timeValue, locale) {
  const raw = normalizeTime(timeValue);
  const [hStr, mStr] = raw.split(":");
  const hours = Number(hStr);
  const minutes = Number(mStr);
  const lang = normalizeLang(locale);

  if (lang === "en") {
    const suffix = hours >= 12 ? "pm" : "am";
    const h12 = hours % 12 === 0 ? 12 : hours % 12;
    const minutePart = minutes ? `:${String(minutes).padStart(2, "0")}` : "";
    return `${h12}${minutePart} ${suffix}`.replace(/\s+/g, " ").trim();
  }

  const minutePart = minutes ? `h${String(minutes).padStart(2, "0")}` : "h";
  return `${hours}${minutePart}`;
}

/** Plage horaire d’une ligne (texte API ou calcul). */
export function rowHoursLabel(row, locale = "fr") {
  if (!row) return "";
  const lang = normalizeLang(locale);
  const manual = String(row[`text_${lang}`] ?? row.text ?? "").trim();
  if (manual) return manual;

  const { open, close } = timeOpenClose(row);
  const openLabel = formatClock(open, locale);
  const closeLabel = formatClock(close, locale);
  return `${openLabel}–${closeLabel}`;
}

function sameHours(a, b) {
  const ta = timeOpenClose(a);
  const tb = timeOpenClose(b);
  return ta.open === tb.open && ta.close === tb.close;
}

function pickCanonicalRow(rows) {
  if (!rows.length) return null;
  const daily = rows.find((r) => parseDayOfWeek(r) === 0);
  if (daily) return daily;

  const week = rows
    .filter((r) => {
      const d = parseDayOfWeek(r);
      return d >= 1 && d <= 7;
    })
    .sort((a, b) => parseDayOfWeek(a) - parseDayOfWeek(b));

  if (week.length === 7 && week.every((r) => sameHours(r, week[0]))) {
    return week[0];
  }

  return week[0] ?? rows[0];
}

function groupWeekdayRows(rows) {
  const sorted = [...rows].sort((a, b) => parseDayOfWeek(a) - parseDayOfWeek(b));
  /** @type {{ start: number, end: number, row: object }[]} */
  const groups = [];

  for (const row of sorted) {
    const day = parseDayOfWeek(row);
    const last = groups[groups.length - 1];
    if (last && sameHours(last.row, row) && last.end === day - 1) {
      last.end = day;
    } else {
      groups.push({ start: day, end: day, row });
    }
  }
  return groups;
}

/**
 * @param {{ weekday: (isoDay: number) => string, range: (startIso: number, endIso: number) => string }} labels
 */
function formatWeekdayGroups(groups, rowLocale, labels) {
  return groups
    .map(({ start, end, row }) => {
      const hours = rowHoursLabel(row, rowLocale);
      const dayLabel =
        start === end
          ? labels.weekday(start)
          : labels.range(labels.weekday(start), labels.weekday(end));
      return `${dayLabel} ${hours}`;
    })
    .join(" · ");
}

/**
 * @param {object[]} rows — `entities_opening_hours` (rôle réception)
 * @param {string} locale
 * @param {{
 *   t: (key: string, values?: Record<string, string>) => string,
 *   weekday: (isoDay: number) => string,
 * }} copy
 */
export function buildReceptionHoursDisplay(rows, locale, copy) {
  const list = Array.isArray(rows) ? rows.filter((r) => r && r.available !== false) : [];
  if (!list.length) {
    return { short: null, cta: null, faq: null, detail: null };
  }

  const dailyRows = list.filter((r) => parseDayOfWeek(r) === 0);
  const weekdayRows = list.filter((r) => {
    const d = parseDayOfWeek(r);
    return d >= 1 && d <= 7;
  });

  const lang = normalizeLang(locale);
  const rangeLabels = {
    weekday: (iso) => copy.weekday(iso),
    range: (a, b) =>
      lang === "en" ? `${a}–${b}` : lang === "pt" ? `${a}–${b}` : `${a}–${b}`,
  };

  if (dailyRows.length > 0) {
    const hours = rowHoursLabel(dailyRows[0], locale);
    const natural =
      lang === "en"
        ? `every day from ${formatClock(timeOpenClose(dailyRows[0]).open, locale)} to ${formatClock(timeOpenClose(dailyRows[0]).close, locale)}`
        : lang === "pt"
          ? `todos os dias das ${formatClock(timeOpenClose(dailyRows[0]).open, locale)} às ${formatClock(timeOpenClose(dailyRows[0]).close, locale)}`
          : `tous les jours de ${formatClock(timeOpenClose(dailyRows[0]).open, locale)} à ${formatClock(timeOpenClose(dailyRows[0]).close, locale)}`;

    return {
      short: hours,
      cta: copy.t("everyDay", { hours }),
      faq: copy.t("faq", { schedule: natural }),
      detail: natural,
    };
  }

  if (weekdayRows.length > 0) {
    if (weekdayRows.length === 7 && weekdayRows.every((r) => sameHours(r, weekdayRows[0]))) {
      const hours = rowHoursLabel(weekdayRows[0], locale);
      const natural =
        lang === "en"
          ? `every day from ${formatClock(timeOpenClose(weekdayRows[0]).open, locale)} to ${formatClock(timeOpenClose(weekdayRows[0]).close, locale)}`
          : lang === "pt"
            ? `todos os dias das ${formatClock(timeOpenClose(weekdayRows[0]).open, locale)} às ${formatClock(timeOpenClose(weekdayRows[0]).close, locale)}`
            : `tous les jours de ${formatClock(timeOpenClose(weekdayRows[0]).open, locale)} à ${formatClock(timeOpenClose(weekdayRows[0]).close, locale)}`;

      return {
        short: hours,
        cta: copy.t("everyDay", { hours }),
        faq: copy.t("faq", { schedule: natural }),
        detail: natural,
      };
    }

    const groups = groupWeekdayRows(weekdayRows);
    const schedule = formatWeekdayGroups(groups, locale, rangeLabels);
    const short = rowHoursLabel(pickCanonicalRow(weekdayRows), locale);

    return {
      short: groups.length === 1 ? rowHoursLabel(groups[0].row, locale) : schedule,
      cta: copy.t("varied", { schedule }),
      faq: copy.t("faq", { schedule }),
      detail: schedule,
    };
  }

  const fallback = rowHoursLabel(list[0], locale);
  return {
    short: fallback,
    cta: copy.t("varied", { schedule: fallback }),
    faq: copy.t("faq", { schedule: fallback }),
    detail: fallback,
  };
}

export { WEEKDAY_ISO_TO_KEY, parseDayOfWeek };