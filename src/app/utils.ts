import { characters } from "./characters";
import type { AppState, DiaryRecord, MoodChoice } from "./types";

export const STORAGE_KEY = "ringing-diary-v6";
export const ARCHIVE_PAGE_SIZE = 8;

export function getTimeOfDay(): "day" | "evening" | "night" {
  const hour = new Date().getHours();
  if (hour >= 6 && hour < 17) return "day";
  if (hour >= 17 && hour < 20) return "evening";
  return "night";
}

export function pickFromPool(items: string[]) {
  return items[Math.floor(Math.random() * items.length)] ?? "";
}

export function getTodayDate(): string {
  return new Date().toLocaleDateString("en-CA");
}

export function getKoreanDateLabel(dateText: string): string {
  const date = new Date(`${dateText}T00:00:00`);
  const weekday = new Intl.DateTimeFormat("ko-KR", { weekday: "long" }).format(date);
  const month = date.getMonth() + 1;
  const day = date.getDate();
  return `${month}월 ${day}일 ${weekday}`;
}

export function getArchiveNoteVariant(dateText: string): string {
  const variants = ["note-blush", "note-mist", "note-sand", "note-sage", "note-lilac"];
  const seed = dateText.split("").reduce((sum, char) => sum + char.charCodeAt(0), 0);
  return variants[seed % variants.length];
}

export function getWeekDates(dateText: string): string[] {
  const today = new Date(`${dateText}T00:00:00`);
  const weekday = today.getDay();
  const mondayOffset = weekday === 0 ? -6 : 1 - weekday;
  const monday = new Date(today);
  monday.setDate(today.getDate() + mondayOffset);

  return Array.from({ length: 7 }, (_, index) => {
    const date = new Date(monday);
    date.setDate(monday.getDate() + index);
    return date.toLocaleDateString("en-CA");
  });
}

export function isSafeIndex(value: unknown): value is number {
  return (
    typeof value === "number" &&
    Number.isInteger(value) &&
    value >= 0 &&
    value < characters.length
  );
}

export function isSafeMood(value: unknown): value is MoodChoice {
  return value === 1 || value === 2 || value === 3 || value === 4 || value === 5;
}

export function pickWeightedCharacter(mood: MoodChoice): number {
  const weights =
    mood === 1
      ? [5, 45, 25, 5, 20]
      : mood === 2
        ? [10, 30, 25, 10, 25]
        : mood === 3
          ? [15, 20, 15, 20, 30]
          : mood === 4
            ? [30, 10, 10, 35, 15]
            : [40, 5, 10, 35, 10];

  const roll = Math.random() * weights.reduce((sum, weight) => sum + weight, 0);
  let cursor = 0;

  for (let index = 0; index < weights.length; index += 1) {
    cursor += weights[index];
    if (roll < cursor) {
      return index;
    }
  }

  return 0;
}

export function getCharacterById(characterId: string) {
  return characters.find((character) => character.id === characterId) ?? null;
}

export function getCharacterFromRecord(record: Pick<DiaryRecord, "characterId" | "character">) {
  return getCharacterById(record.characterId) ?? characters.find((character) => character.name === record.character) ?? null;
}

export function getPersistedState(): AppState {
  const today = getTodayDate();
  let raw: {
    records?: unknown;
    todayDate?: unknown;
    todayCharacterIdx?: unknown;
    todayDone?: unknown;
    todayPath?: unknown;
    todayMood?: unknown;
    todayQuestion?: unknown;
    todaySaveMessage?: unknown;
    todayIdleMessage?: unknown;
    todayDraft?: unknown;
  } = {};

  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      raw = JSON.parse(stored);
    }
  } catch {
    raw = {};
  }

  const records = Array.isArray(raw.records)
    ? raw.records.filter(
        (record): record is DiaryRecord =>
          typeof record === "object" &&
          record !== null &&
          typeof (record as DiaryRecord).id === "string" &&
          typeof (record as DiaryRecord).date === "string" &&
          typeof (record as DiaryRecord).character === "string" &&
          typeof (record as DiaryRecord).answer === "string",
      )
    : [];

  const todayRecord =
    raw.todayDate === today
      ? [...records].reverse().find((record) => record.date === today) ?? null
      : null;

  const derivedTodayCharacterIdx =
    todayRecord !== null
      ? characters.findIndex(
          (character) =>
            character.id === todayRecord.characterId || character.name === todayRecord.character,
        )
      : -1;

  const todayCharacterIdx =
    raw.todayDate === today && isSafeIndex(raw.todayCharacterIdx)
      ? raw.todayCharacterIdx
      : derivedTodayCharacterIdx >= 0
        ? derivedTodayCharacterIdx
        : null;

  const state: AppState = {
    records,
    todayCharacterIdx,
    todayDate: today,
    todayDone: raw.todayDate === today && typeof raw.todayDone === "string" ? raw.todayDone : null,
    todayMood:
      raw.todayDate === today
        ? isSafeMood(raw.todayMood)
          ? raw.todayMood
          : raw.todayPath === "meadow"
            ? 5
            : raw.todayPath === "trail"
              ? 1
              : null
        : null,
    todayQuestion:
      raw.todayDate === today && typeof raw.todayQuestion === "string"
        ? raw.todayQuestion
        : todayRecord?.question ?? null,
    todaySaveMessage:
      raw.todayDate === today && typeof raw.todaySaveMessage === "string" ? raw.todaySaveMessage : null,
    todayIdleMessage:
      raw.todayDate === today && typeof raw.todayIdleMessage === "string" ? raw.todayIdleMessage : null,
    todayDraft: raw.todayDate === today && typeof raw.todayDraft === "string" ? raw.todayDraft : "",
  };

  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify({
      ...state,
      todayDate: today,
      todayDone: state.todayDone ?? null,
    }),
  );

  return state;
}

export function saveState(state: AppState) {
  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify({
      ...state,
      todayDate: getTodayDate(),
      todayDone: state.todayDone ?? null,
    }),
  );
}
