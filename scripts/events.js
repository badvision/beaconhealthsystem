/**
 * events.js — shared, DOM-free event logic for the event-filter and event-list blocks:
 * index row normalisation, site-time-zone formatting, filter matching and the
 * `filterState` URL schema (with the param names the combined event-list used).
 */
import { splitList, parseIndexDate } from './query-index.js';
import { splitValues } from './filter-state.js';

export const DEFAULT_EVENT_SOURCE = '/events/query-index.json';
// fallback sheet (generated from the imported events) while the live index is empty or missing
export const DEFAULT_EVENT_FALLBACK = '/events/events-index.json';

/* index column aliases, first match wins */
const FIELDS = {
  title: ['title', 'eventTitle', 'name'],
  path: ['path', 'url'],
  start: ['startDate', 'start', 'eventStart', 'date', 'eventDate'],
  end: ['endDate', 'end', 'eventEnd'],
  allDay: ['allDay', 'all-day'],
  venue: ['venue', 'location', 'eventVenue'],
  organizer: ['organizer', 'eventOrganizer'],
  series: ['series', 'eventSeries'],
  city: ['city', 'venueCity'],
  category: ['category', 'categories', 'eventCategory', 'tags'],
  image: ['image', 'thumbnail'],
  description: ['description', 'excerpt', 'summary'],
};

function pick(row, names) {
  const name = names.find((n) => row[n] !== undefined && row[n] !== '');
  return name ? row[name] : '';
}

/** Index/sheet row → event record. */
export function normaliseEvent(row) {
  const start = parseIndexDate(pick(row, FIELDS.start));
  const end = parseIndexDate(pick(row, FIELDS.end)) || start;
  const allDayRaw = `${pick(row, FIELDS.allDay)}`.toLowerCase();
  return {
    title: `${pick(row, FIELDS.title)}`.trim(),
    path: `${pick(row, FIELDS.path)}`.trim(),
    start,
    end,
    allDay: allDayRaw === 'true' || allDayRaw === 'yes' || allDayRaw === '1',
    venue: `${pick(row, FIELDS.venue)}`.trim(),
    organizer: `${pick(row, FIELDS.organizer)}`.trim(),
    series: `${pick(row, FIELDS.series)}`.trim(),
    city: `${pick(row, FIELDS.city)}`.trim(),
    categories: splitList(pick(row, FIELDS.category)),
    image: `${pick(row, FIELDS.image)}`.trim(),
    description: `${pick(row, FIELDS.description)}`.trim(),
  };
}

// Events are shown in the site's local time (Beacon: northern Indiana / southwest Michigan,
// US Eastern), like the source calendar, whatever the visitor's own time zone.
export const TIME_ZONE = 'America/Indiana/Indianapolis';
const fmt = (opts) => new Intl.DateTimeFormat('en-US', { timeZone: TIME_ZONE, ...opts });
export const fmtDate = fmt({ month: 'long', day: 'numeric', year: 'numeric' });
const fmtDayMonth = fmt({ month: 'long', day: 'numeric' });
const fmtTime = fmt({ hour: 'numeric', minute: '2-digit' });
export const fmtMonth = fmt({ month: 'long', year: 'numeric' });
export const fmtWeekday = fmt({ weekday: 'long' });
export const fmtBadgeMonth = fmt({ month: 'short' });
const fmtParts = fmt({
  year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', hourCycle: 'h23',
});

export const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
export const TIMES_OF_DAY = ['Morning', 'Afternoon', 'Evening'];

/** Calendar fields of a date in the site time zone. */
export function zoned(d) {
  const parts = Object.fromEntries(fmtParts.formatToParts(d).map((x) => [x.type, x.value]));
  return {
    year: Number(parts.year),
    month: Number(parts.month),
    day: Number(parts.day),
    hour: Number(parts.hour) % 24,
  };
}

/** `YYYY-MM-DD` of a date in the site time zone (comparable as a string). */
export function dayKey(d) {
  if (!d) return '';
  const z = zoned(d);
  return `${z.year}-${`${z.month}`.padStart(2, '0')}-${`${z.day}`.padStart(2, '0')}`;
}

export function sameDay(a, b) {
  return dayKey(a) === dayKey(b);
}

function formatDay(d, now = new Date()) {
  return zoned(d).year === zoned(now).year ? fmtDayMonth.format(d) : fmtDate.format(d);
}

/** "December 7 @ 6:30 pm - 9:00 pm" style range. */
export function formatRange(ev, now = new Date()) {
  const { start, end, allDay } = ev;
  if (!start) return '';
  const time = (d) => fmtTime.format(d).toLowerCase();
  const day = (d) => formatDay(d, now);
  if (allDay) {
    return sameDay(start, end) ? day(start) : `${day(start)} - ${day(end)}`;
  }
  if (sameDay(start, end)) {
    const endTime = end.getTime() !== start.getTime() ? ` - ${time(end)}` : '';
    return `${day(start)} @ ${time(start)}${endTime}`;
  }
  return `${day(start)} @ ${time(start)} - ${day(end)} @ ${time(end)}`;
}

export function timeOfDay(d) {
  const h = zoned(d).hour;
  if (h < 12) return 'Morning';
  if (h < 17) return 'Afternoon';
  return 'Evening';
}

export function uniqueSorted(values) {
  return [...new Set(values.filter(Boolean))].sort((a, b) => a.localeCompare(b));
}

/** Filter dimensions with the values present in the data (empty dimensions are omitted). */
export function filterOptions(events) {
  return [
    ['category', 'Event Category', uniqueSorted(events.flatMap((e) => e.categories))],
    ['venue', 'Venues', uniqueSorted(events.map((e) => e.venue))],
    ['day', 'Day', WEEKDAYS.filter((d) => events.some((e) => e.start && fmtWeekday.format(e.start) === d))],
    ['time', 'Time', TIMES_OF_DAY
      .filter((t) => events.some((e) => e.start && !e.allDay && timeOfDay(e.start) === t))],
    ['city', 'City', uniqueSorted(events.map((e) => e.city))],
  ].filter(([, , values]) => values.length);
}

/** Facets the list can lock from its binding config (venue/organizer/series pages). */
export const EVENT_LOCK_KEYS = ['category', 'venue', 'organizer', 'series', 'city'];

const truthy = (v) => (/^(1|true|yes|on|past)$/i.test(`${v || ''}`.trim()) ? '1' : '');
const isoDay = (v) => (/^\d{4}-\d{2}-\d{2}/.test(`${v || ''}`) ? `${v}`.slice(0, 10) : '');

/**
 * Events `filterState` URL schema. Canonical names first; aliases keep deep links from
 * the source calendar (The Events Calendar: `tribe-bar-search`, `tribe-bar-date`,
 * `eventDisplay=past`, `tribe_eventcategory`, `tribe_venue`) working.
 */
export const EVENT_SCHEMA = {
  q: ['q', 'tribe-bar-search'],
  page: ['page'],
  facets: {
    category: ['category', 'tribe_eventcategory', 'tribe-events-cat'],
    venue: ['venue', 'tribe_venue'],
    city: ['city'],
    day: ['day'],
    time: ['time'],
  },
  extra: {
    past: { names: ['past', 'eventDisplay'], parse: truthy },
    from: { names: ['from', 'tribe-bar-date'], parse: isoDay },
    to: { names: ['to'], parse: isoDay },
  },
};

const lower = (v) => `${v || ''}`.toLowerCase();
/** Facet values compare as slugs (`flu-clinic`, `Flu Clinic` and `flu clinic` are one value). */
export const facetKey = (v) => `${v || ''}`.toLowerCase().trim().replace(/&amp;/g, '&')
  .replace(/[^a-z0-9]+/g, '-')
  .replace(/^-|-$/g, '');

/**
 * Does an event match a filterState? Facets: any value within a facet, all facets;
 * `q`: every word in title/description/venue/city/categories; `from`/`to`: the event
 * overlaps the day range (site time zone).
 */
export function eventMatches(ev, state = {}) {
  const facets = state.facets || {};
  const want = (k) => splitValues(facets[k]).map(facetKey);
  const cats = want('category');
  if (cats.length && !ev.categories.some((c) => cats.includes(facetKey(c)))) return false;
  const one = (k, value) => {
    const w = want(k);
    return !w.length || w.includes(facetKey(value));
  };
  if (!one('venue', ev.venue) || !one('series', ev.series) || !one('city', ev.city)) return false;
  const orgs = want('organizer');
  if (orgs.length && !splitList(ev.organizer).some((o) => orgs.includes(facetKey(o)))) return false;
  const days = want('day');
  const weekday = ev.start ? facetKey(fmtWeekday.format(ev.start)) : '';
  if (days.length && !days.includes(weekday)) return false;
  const times = want('time');
  if (times.length && (!ev.start || ev.allDay || !times.includes(facetKey(timeOfDay(ev.start))))) {
    return false;
  }
  if (state.from && dayKey(ev.end || ev.start) < state.from) return false;
  if (state.to && dayKey(ev.start) > state.to) return false;
  const q = lower(state.q).trim();
  if (q) {
    const hay = lower([ev.title, ev.description, ev.venue, ev.city, ...ev.categories].join(' '));
    if (!q.split(/\s+/).every((t) => hay.includes(t))) return false;
  }
  return true;
}

/**
 * Events shown for a state: dated events, upcoming (or past with `past`), matching,
 * sorted by start (past: newest first). A `from`/`to` range replaces the
 * upcoming/past split.
 */
export function selectEvents(events, state = {}, now = new Date()) {
  const past = state.past === '1' || state.past === true;
  const ranged = Boolean(state.from || state.to);
  return events
    .filter((e) => e.start)
    .filter((e) => ranged || (past ? e.end < now : e.end >= now))
    .filter((e) => eventMatches(e, state))
    .sort((a, b) => (past && !ranged ? b.start - a.start : a.start - b.start));
}

/**
 * Events matching `state` in fuzzy relevance order: the date window and facets
 * apply exactly as in `selectEvents`, but `q` goes through the search engine
 * (scripts/fuzzy-search: Damerau–Levenshtein fuzzy + BM25) instead of the
 * per-word substring check, so near-miss queries still match and results are
 * relevance-ranked (not chronological).
 * @returns {Promise<object[]|null>} Ranked events, or null when `q` is empty
 *   or the engine is unavailable — callers fall back to `selectEvents`.
 */
export async function rankedEvents(events, state = {}, now = new Date()) {
  if (!`${state.q || ''}`.trim()) return null;
  const { rankDocs, EVENT_FIELDS } = await import('./fuzzy-search/rank.js');
  const ranked = await rankDocs(events, EVENT_FIELDS, state.q);
  if (!ranked) return null;
  const past = state.past === '1' || state.past === true;
  const ranged = Boolean(state.from || state.to);
  const dated = new Set(events
    .filter((e) => e.start)
    .filter((e) => ranged || (past ? e.end < now : e.end >= now)));
  return ranked
    .filter((e) => dated.has(e) && eventMatches(e, { ...state, q: '' }));
}
