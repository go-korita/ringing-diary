export type Screen = "tutorial" | "home" | "entering" | "path" | "forest" | "writing" | "saved" | "archive-detail";
export type Tab = "forest" | "archive" | "report";
export type MoodChoice = 1 | 2 | 3 | 4 | 5;
export type ReportMode = "list" | "detail";

export type Character = {
  id: string;
  name: string;
  emotion: string;
  color: string;
  introMessages: [string, string];
  promptPool: string[];
  saveMessages: string[];
  idleMessages: string[];
  image: string;
  sprite: string;
  frameRatio: number;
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
  anonymousKey?: string | null;
  todayCharacterIdx: number | null;
  todayDate: string;
  tutorialSeen?: boolean;
  todayDone?: string | null;
  todayMood?: MoodChoice | null;
  todayQuestion?: string | null;
  todayIntroSeen?: boolean | null;
  todaySaveMessage?: string | null;
  todayIdleMessage?: string | null;
  todayDraft?: string | null;
};
