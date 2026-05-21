export type Screen = "home" | "entering" | "path" | "forest" | "writing" | "saved" | "archive-detail";
export type Tab = "forest" | "archive" | "report";
export type MoodChoice = 1 | 2 | 3 | 4 | 5;
export type ReportMode = "list" | "detail";

export type Character = {
  id: string;
  name: string;
  emotion: string;
  color: string;
  promptPool: string[];
  saveMessages: string[];
  idleMessages: string[];
  image: string;
  profile: string;
  personality: string;
  likes: string;
  birthday: string;
  keywords: string[];
};

export type DiaryRecord = {
  id: string;
  date: string;
  characterId: string;
  character: string;
  emotion: string;
  question: string;
  answer: string;
  createdAt: number;
};

export type AppState = {
  records: DiaryRecord[];
  todayCharacterIdx: number | null;
  todayDate: string;
  todayDone?: string | null;
  todayMood?: MoodChoice | null;
  todayQuestion?: string | null;
  todaySaveMessage?: string | null;
  todayIdleMessage?: string | null;
  todayDraft?: string | null;
};
