import { Storage, getAnonymousKey } from "@apps-in-toss/web-framework";
import { characters } from "./characters";
import type { AppState, DiaryRecord, MoodChoice } from "./types";

export const STORAGE_KEY = "ringing-diary-v11";
export const ARCHIVE_PAGE_SIZE = 8;

function isBrowserStorageAvailable() {
  return typeof window !== "undefined" && typeof window.localStorage !== "undefined";
}

async function readStoredValue(key: string) {
  try {
    const nativeValue = await Storage.getItem(key);
    if (nativeValue !== null) {
      return nativeValue;
    }
  } catch {
    // fall through to browser storage
  }

  if (!isBrowserStorageAvailable()) return null;

  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

async function writeStoredValue(key: string, value: string) {
  try {
    await Storage.setItem(key, value);
  } catch {
    // ignore and keep browser fallback
  }

  if (!isBrowserStorageAvailable()) return;

  try {
    window.localStorage.setItem(key, value);
  } catch {
    // noop
  }
}

async function resolveAnonymousKey() {
  try {
    const result = await getAnonymousKey();
    if (result && result !== "ERROR" && result.type === "HASH") {
      return result.hash;
    }
  } catch {
    // noop
  }

  return null;
}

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
      ? [8, 38, 23, 4, 27]
      : mood === 2
        ? [14, 24, 22, 8, 32]
        : mood === 3
          ? [20, 15, 12, 16, 37]
          : mood === 4
            ? [34, 8, 8, 30, 20]
            : [45, 4, 8, 28, 15];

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

export function createDefaultState(today = getTodayDate()): AppState {
  return {
    records: [],
    anonymousKey: null,
    todayCharacterIdx: null,
    todayDate: today,
    tutorialSeen: false,
    todayDone: null,
    todayMood: null,
    todayQuestion: null,
    todayIntroSeen: false,
    todaySaveMessage: null,
    todayIdleMessage: null,
    todayDraft: "",
  };
}

export async function getPersistedState(): Promise<AppState> {
  const today = getTodayDate();
  let raw: {
    records?: unknown;
    anonymousKey?: unknown;
    todayDate?: unknown;
    todayCharacterIdx?: unknown;
    tutorialSeen?: unknown;
    todayDone?: unknown;
    todayPath?: unknown;
    todayMood?: unknown;
    todayQuestion?: unknown;
    todayIntroSeen?: unknown;
    todaySaveMessage?: unknown;
    todayIdleMessage?: unknown;
    todayDraft?: unknown;
  } = {};

  try {
    const stored = await readStoredValue(STORAGE_KEY);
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

  const anonymousKey =
    typeof raw.anonymousKey === "string" && raw.anonymousKey.length > 0
      ? raw.anonymousKey
      : await resolveAnonymousKey();

  const state: AppState = {
    records,
    anonymousKey,
    todayCharacterIdx,
    todayDate: today,
    tutorialSeen: typeof raw.tutorialSeen === "boolean" ? raw.tutorialSeen : false,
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
    todayIntroSeen:
      raw.todayDate === today && typeof raw.todayIntroSeen === "boolean" ? raw.todayIntroSeen : false,
    todaySaveMessage:
      raw.todayDate === today && typeof raw.todaySaveMessage === "string" ? raw.todaySaveMessage : null,
    todayIdleMessage:
      raw.todayDate === today && typeof raw.todayIdleMessage === "string" ? raw.todayIdleMessage : null,
    todayDraft: raw.todayDate === today && typeof raw.todayDraft === "string" ? raw.todayDraft : "",
  };

  await writeStoredValue(
    STORAGE_KEY,
    JSON.stringify({
      ...state,
      todayDate: today,
      todayDone: state.todayDone ?? null,
    }),
  );

  return state;
}

export async function saveState(state: AppState) {
  await writeStoredValue(
    STORAGE_KEY,
    JSON.stringify({
      ...state,
      todayDate: getTodayDate(),
      todayDone: state.todayDone ?? null,
    }),
  );
}
