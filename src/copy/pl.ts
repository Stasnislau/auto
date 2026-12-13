import { pctOf } from '@/domain/wear';
import type { Remaining } from '@/domain/remaining';
import type { ISODate } from '@/domain/types';

export const pl = {
  state: { new: 'Nowa', ok: 'OK', dueSoon: 'Wkrótce wymiana', replace: 'Do wymiany', urgent: 'Pilne' },
  dashboard: {
    carOverline: 'Twoje auto', carPickerA11y: 'Wybierz auto',
    carSearchPlaceholder: 'Szukaj auta', carSearchEmpty: 'Brak pasujących aut',
    healthTitle: 'Stan auta',
    overall: { healthy: 'Auto w dobrej formie', attention: 'Wymaga uwagi', critical: 'Wymaga pilnej uwagi' },
    hero: {
      healthyTitle: 'Auto w dobrej formie',
      urgentNote: 'Część ważna dla bezpieczeństwa',
      replaceDetail: (pct: string) => `Zużycie ${pct} · minął zalecany okres`,
      gaugeA11y: (name: string, pct: string) => `${name}, zużycie ${pct}`,
      healthyDetail: (name: string, left: string) => `Najbliżej wymiany: ${name}, za ok. ${left}`,
      ctaBuy: 'Dobierz część', ctaDetails: 'Zobacz szczegóły',
      prevPart: 'Poprzednia część', nextPart: 'Następna część',
      stepA11y: (index: number, total: number) => `Część ${index} z ${total}`,
    },
    fitment: 'Pasuje do Twojego auta',
    forecastTitle: 'Prognoza przebiegu', forecastA11y: 'Prognoza przebiegu auta',
    forecastSegments: ['Teraz', '+5 tys.', '+10 tys.', '+20 tys.'],
    odometerNow: (km: string) => `Przebieg: ${km}`,
    topTitle: 'Najpilniejsze części', topAll: 'Wszystkie części',
    drawerButton: 'Porada dla Twojego auta',
    remaining: { left: (amount: string) => `zostało ok. ${amount}`, over: (amount: string) => `po terminie o ${amount}`, atLimit: 'limit osiągnięty' },
    countShort: { urgent: 'do wymiany', soon: 'wkrótce', ok: 'w porządku' },
    inspectTitle: 'Sprawdź swoje auto',
    settingsA11y: 'Ustawienia auta',
    partsA11y: 'Części auta',
  },
  drawer: { title: 'Twoje auta', a11y: 'Panel aut', listA11y: 'Lista aut' },
  partsDrawer: {
    title: 'Części', a11y: 'Panel części', listA11y: 'Lista części', editA11y: (name: string) => `Edytuj: ${name}`,
    back: 'Wróć do listy', replacedOn: (date: string) => `Wymiana ${date}`,
    editing: (name: string) => `Edycja: ${name}`,
  },
  catalogField: { other: 'Inny' },
  calendar: {
    months: ['styczeń', 'luty', 'marzec', 'kwiecień', 'maj', 'czerwiec', 'lipiec', 'sierpień', 'wrzesień', 'październik', 'listopad', 'grudzień'],
    weekdays: ['Pn', 'Wt', 'Śr', 'Cz', 'Pt', 'So', 'Nd'],
    prev: 'Poprzedni miesiąc', next: 'Następny miesiąc', pickYear: 'Wybierz rok', pickDate: 'Wybierz datę',
  },
  partEdit: {
    installedAt: 'Data wymiany', installedAtKm: 'Przebieg przy wymianie (km)',
    model: 'Model części', modelA11y: 'Model części', modelNone: 'Nie wybrano', modelOther: 'Inny',
    modelOtherLabel: 'Nazwa modelu', replacedToday: 'Wymieniona dziś', save: 'Zapisz', cancel: 'Anuluj',
  },
  carEdit: {
    carSection: 'Dane auta', name: 'Nazwa auta (opcjonalnie)', partsSection: 'Zamontowane części',
    mileage: 'Przebieg (km)', firstRegistration: 'Pierwsza rejestracja', engine: 'Silnik', engineA11y: 'Silnik', engineOtherLabel: 'Oznaczenie silnika',
    bodyType: 'Nadwozie', bodyTypeA11y: 'Typ nadwozia',
    bodyTypes: { hatchback: 'Hatchback', sedan: 'Sedan', suv: 'SUV' },
    installedAt: 'Data montażu (DD.MM.RRRR)', installedAtKm: 'Przebieg przy montażu (km)',
    replacedToday: 'Wymieniona dziś',
    save: 'Zapisz', cancel: 'Anuluj',
    errors: {
      number: 'Wpisz liczbę całkowitą, np. 218400',
      date: 'Wpisz prawdziwą datę w formacie DD.MM.RRRR',
      future: 'Data nie może być z przyszłości',
      engine: 'Podaj oznaczenie silnika',
      belowInstallKm: 'Przebieg nie może być niższy niż przebieg przy montażu części',
      aboveMileage: 'Nie może być wyższy niż przebieg auta',
    },
  },
  carAdd: {
    fabA11y: 'Dodaj auto', a11y: 'Dodaj auto', title: 'Dodaj auto',
    baseModel: 'Model bazowy', baseModelA11y: 'Model bazowy nowego auta',
    name: 'Nazwa auta (opcjonalnie)', firstRegistration: 'Pierwsza rejestracja',
    save: 'Dodaj auto',
    errors: { year: 'Wpisz rok, np. 2018', futureYear: 'Rok nie może być z przyszłości' },
  },
  inspect: {
    loading: 'Ładowanie modelu…',
    partDetails: 'Szczegóły części',
    wholeCar: 'Całe auto',
    title: 'Sprawdź swoje auto', back: 'Wróć', modeA11y: 'Sposób przeglądania auta', modes: { '3d': 'Model 3D', list: 'Lista' },
    hint: 'Dotknij zaznaczonego miejsca na aucie',
    glFailed: 'Model 3D nie działa na tym urządzeniu. Pokazujemy listę części.',
    canvasA11y: 'Model 3D auta z zaznaczonymi częściami',
  },
  row: {
    wear: (pct: string) => `Zużycie ${pct}`,
    a11y: (name: string, state: string, pct: string) => `${name}, ${state}, zużycie ${pct}`,
  },
  sheet: {
    a11y: 'Szczegóły części', close: 'Zamknij', tipTitle: 'Porada',
    chartTitle: 'Kiedy wymiana', chartMarker: 'wymiana', chartNow: 'teraz',
    chartCross: (amount: string) => `wymiana za ~${amount}`,
    chartOver: (amount: string) => `po terminie o ${amount}`,
    price: (min: string, max: string) => `Cena części: ${min}–${max}`,
    sourceFactory: (d: string) => `Część fabryczna, od ${d}`,
    model: (name: string) => `Model: ${name}`,
    sourceOrder: (d: string) => `Zamówione w Autofixer, ${d}`,
    sourceManual: (d: string) => `Wymienione ${d}, wpis ręczny`,
    cta: 'Dobierz część', gaugeLabel: 'zużycia',
    genericTitle: 'Porada dla Twojego auta',
    tipImageA11y: 'Ilustracja do porady',
  },
  chat: {
    title: 'Czat z doradcą Autofixer', openA11y: 'Otwórz czat z doradcą', back: 'Wróć',
    listA11y: 'Rozmowa z doradcą', inputLabel: 'Napisz wiadomość', inputPlaceholder: 'Napisz do doradcy…', send: 'Wyślij',
    messageA11y: (who: string, text: string, time: string) => `${who}, ${time}: ${text}`,
    whoAdvisor: 'Doradca', whoYou: 'Ty',
    comingSoon: 'Dziękujemy! Odpowiedzi doradcy pojawią się wkrótce.',
    greeting: (car: string) => `Dzień dobry! Sprawdziłem dane Twojego auta (${car}). W czym mogę pomóc?`,
    askUrgent: 'Co jest teraz najpilniejsze w moim aucie?',
    askLifespan: (part: string) => `Na jak długo wystarczy nowa część: ${part}?`,
    askNext: 'A co z kolejną częścią?',
    mostUrgentLead: 'Najpilniejsze w Twoim aucie',
    verdict: {
      urgent: 'to pilne — wymień jak najszybciej',
      replace: 'czas na wymianę',
      dueSoon: 'wymiana wkrótce',
      ok: 'jest w dobrym stanie',
      new: 'jest w dobrym stanie',
    },
    status: (part: string, pct: string, verdict: string) => `${part}: zużycie ${pct}, ${verdict}.`,
    lifespan: (part: string, span: string) => `${part}: nowa część według specyfikacji wytrzyma ${span}.`,
    lifespanKm: (km: string) => `ok. ${km}`,
    lifespanMonths: (n: number) => `ok. ${n} mies.`,
    lifespanBoth: (km: string, n: number) => `ok. ${km} lub ${n} mies. (co nastąpi pierwsze)`,
  },
  loading: 'Ładowanie',
  haptics: {
    tap: 'dotyk', select: 'wybór', open: 'otwarcie', close: 'zamknięcie', threshold: 'próg',
    snapBack: 'powrót', success: 'sukces', warning: 'ostrzeżenie',
  },
} as const;

const NBSP = ' ';

function groupThousands(n: number): string {
  return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, NBSP);
}

/** 218400 -> '218 400 km' (non-breaking spaces). Hand-rolled: Hermes Intl 'pl-PL' grouping is not relied on. */
export function formatKm(n: number): string {
  return `${groupThousands(n)}${NBSP}km`;
}

function capitalize(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/** The amount part alone: '9 600 km' on the km axis, '4 mies.' on the time axis (months rounded). */
export function formatRemainingAmount(r: Exclude<Remaining, { kind: 'atLimit' }>): string {
  return r.unit === 'km' ? formatKm(r.amount) : `${Math.round(r.amount)}${NBSP}mies.`;
}

/** How far a part is from its limit, as a sentence: 'Zostało ok. 9 600 km', 'Po terminie o 4 100 km', months on the time axis. */
export function formatRemaining(r: Remaining): string {
  const text = pl.dashboard.remaining;
  if (r.kind === 'atLimit') return capitalize(text.atLimit);
  const amount = formatRemainingAmount(r);
  return capitalize(r.kind === 'over' ? text.over(amount) : text.left(amount));
}

/** A step on the chart axis: 0 -> 'teraz', 2000 km -> '+2k', 500 km -> '+500', 1500 km -> '+1,5k', 3 months -> '+3m' */
export function formatHorizonOffset(unit: 'km' | 'months', offset: number): string {
  if (offset === 0) return pl.sheet.chartNow;
  if (unit === 'months') return `+${Math.round(offset)}m`;
  if (offset < 1000) return `+${Math.round(offset)}`;
  const thousands = Math.round(offset / 100) / 10;
  return `+${String(thousands).replace('.', ',')}k`;
}

/** The distance the chart annotation quotes, rounded so it reads as an estimate: 4 037 km -> '4 000 km'; months rounded by formatRemainingAmount. */
export function formatHorizonAmount(unit: 'km' | 'months', amount: number): string {
  return formatRemainingAmount({ kind: 'left', unit, amount: unit === 'km' ? Math.round(amount / 100) * 100 : amount });
}

/** 320 -> '320 zł' */
export function formatPln(n: number): string {
  return `${groupThousands(n)}${NBSP}zł`;
}

/** 1.41 -> '141%' */
export function formatPct(ratio: number): string {
  return `${pctOf(ratio)}%`;
}

/** '2026-11-24' -> '24.11.2026' */
export function formatDate(iso: ISODate): string {
  const [year, month, day] = iso.split('-');
  return `${day}.${month}.${year}`;
}
