// Status „otwarte / zamknięte” salonów, liczony w strefie Europe/Warsaw (niezależnie od strefy odwiedzającego).
// Jedna funkcja getStatus(salon, now) + dwa formaty tekstu: długi (hero) i krótki (listy).

const TZ = 'Europe/Warsaw';
const DAY_NAMES = ['niedzielę', 'poniedziałek', 'wtorek', 'środę', 'czwartek', 'piątek', 'sobotę'];
const DAY_PREP = ['w', 'w', 'we', 'w', 'w', 'w', 'w']; // „we wtorek”
const SHORT_BREAK = 60; // przerwa ≤ 60 min (Mostowa 14:00–14:30) nie zamyka dnia w tekście „otwarte do …”

const fmt = new Intl.DateTimeFormat('en-GB', {
  timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit',
  hour: '2-digit', minute: '2-digit', hourCycle: 'h23', weekday: 'short',
});
const WD = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };

/** Data i godzina „ściennego zegara” w Warszawie. */
function warsawParts(date) {
  const p = Object.fromEntries(fmt.formatToParts(date).map((x) => [x.type, x.value]));
  return { y: +p.year, m: +p.month, d: +p.day, wd: WD[p.weekday], min: +p.hour * 60 + +p.minute };
}

const toMin = (hhmm) => { const [h, m] = hhmm.split(':').map(Number); return h * 60 + m; };
const toText = (min) => `${Math.floor(min / 60)}:${String(min % 60).padStart(2, '0')}`;

// Wielkanoc (algorytm Meeusa/Jonesa/Butchera), potrzebna do Niedzieli Palmowej.
function easter(y) {
  const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4;
  const f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31), day = ((h + l - 7 * m + 114) % 31) + 1;
  return Date.UTC(y, month - 1, day);
}
const lastSunday = (y, month) => { // month 1–12
  const d = new Date(Date.UTC(y, month, 0));
  return d.getTime() - d.getUTCDay() * 864e5;
};

/**
 * Niedziele handlowe w Polsce [Z]: ostatnia niedziela stycznia, kwietnia, czerwca i sierpnia,
 * Niedziela Palmowa i trzy niedziele przed Wigilią (od 2025). Zwraca znaczniki UTC północy.
 */
function tradingSundays(y) {
  const set = new Set([1, 4, 6, 8].map((m) => lastSunday(y, m)));
  set.add(easter(y) - 7 * 864e5);
  const xmas = Date.UTC(y, 11, 24);
  const firstBefore = xmas - (new Date(xmas).getUTCDay() || 7) * 864e5;
  for (let i = 0; i < 3; i += 1) set.add(firstBefore - i * 7 * 864e5);
  return set;
}

function isTradingSunday({ y, m, d, wd }) {
  return wd === 0 && tradingSundays(y).has(Date.UTC(y, m - 1, d));
}

/** Przedziały danego dnia w minutach, z sąsiednimi przedziałami sklejonymi przy krótkiej przerwie. */
function intervals(salon, wd) {
  return (salon.hours[wd] || []).map(([a, b]) => [toMin(a), toMin(b)]);
}

/**
 * @returns {{
 *   state: 'open' | 'break' | 'closed' | 'check',
 *   until?: string,          // open: godzina zamknięcia (po sklejeniu krótkiej przerwy); break: godzina powrotu
 *   opens?: { when: 'today' | 'tomorrow' | 'day', day?: string, prep?: string, time: string },
 * }}
 */
export function getStatus(salon, now = new Date()) {
  const t = warsawParts(now);

  if (salon.tradingSundays === 'booksy' && isTradingSunday(t)) return { state: 'check' };

  const today = intervals(salon, t.wd);
  for (let i = 0; i < today.length; i += 1) {
    const [a, b] = today[i];
    if (t.min >= a && t.min < b) {
      // „otwarte do”: przeskocz krótkie przerwy
      let end = b;
      for (let j = i + 1; j < today.length && today[j][0] - end <= SHORT_BREAK; j += 1) end = today[j][1];
      return { state: 'open', until: toText(end) };
    }
    const next = today[i + 1];
    if (next && t.min >= b && t.min < next[0] && next[0] - b <= SHORT_BREAK) {
      return { state: 'break', until: toText(next[0]) };
    }
  }

  // najbliższe otwarcie: dziś później albo w kolejnych dniach (maks. tydzień)
  const later = today.find(([a]) => a > t.min);
  if (later) return { state: 'closed', opens: { when: 'today', time: toText(later[0]) } };
  const base = Date.UTC(t.y, t.m - 1, t.d);
  for (let k = 1; k <= 7; k += 1) {
    const date = new Date(base + k * 864e5);
    const wd = date.getUTCDay();
    const parts = { y: date.getUTCFullYear(), m: date.getUTCMonth() + 1, d: date.getUTCDate(), wd };
    if (salon.tradingSundays === 'booksy' && isTradingSunday(parts)) continue; // godziny nieznane
    const iv = intervals(salon, wd);
    if (iv.length) {
      const time = toText(iv[0][0]);
      return k === 1
        ? { state: 'closed', opens: { when: 'tomorrow', time } }
        : { state: 'closed', opens: { when: 'day', day: DAY_NAMES[wd], prep: DAY_PREP[wd], time } };
    }
  }
  return { state: 'closed' };
}

const opensText = (o) => {
  if (!o) return '';
  if (o.when === 'today') return `otwieramy o ${o.time}`;
  if (o.when === 'tomorrow') return `otwieramy jutro o ${o.time}`;
  return `otwieramy ${o.prep} ${o.day} o ${o.time}`;
};

/** Długi format (hero, karty): „Otwarte · zamykamy o 21:00”, „Zamknięte · otwieramy jutro o 9:00”. */
export function statusLong(s) {
  if (s.state === 'open') return `Otwarte · zamykamy o ${s.until}`;
  if (s.state === 'break') return `Przerwa · wracamy o ${s.until}`;
  if (s.state === 'check') return 'Niedziela handlowa · godziny sprawdź w Booksy';
  return s.opens ? `Zamknięte · ${opensText(s.opens)}` : 'Zamknięte';
}

/** Krótki format (listy salonów): „otwarte do 21:00”, „zamknięte, otwieramy o 9:00”. */
export function statusShort(s) {
  if (s.state === 'open') return `otwarte do ${s.until}`;
  if (s.state === 'break') return `przerwa do ${s.until}`;
  if (s.state === 'check') return 'sprawdź w Booksy';
  return s.opens ? `zamknięte, ${opensText(s.opens)}` : 'zamknięte';
}
