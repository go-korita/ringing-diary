import { useEffect, useMemo, useState } from "react";
import "./App.css";
import forestBackground from "../../assets/background/background-forest.png";
import gomamImage from "../../assets/charcater/gomam.png";
import luckyImage from "../../assets/charcater/lucky.png";
import doorImage from "../../assets/img-door.png";

// 시간대별 배경 결정
function getTimeOfDay(): "day" | "evening" | "night" {
  const hour = new Date().getHours();
  if (hour >= 6 && hour < 17) return "day";
  if (hour >= 17 && hour < 20) return "evening";
  return "night";
}

// 시간대별 인사말
function getGreeting(time: "day" | "evening" | "night"): string {
  if (time === "day") return "좋은 하루예요";
  if (time === "evening") return "좋은 저녁이에요";
  return "조용한 밤이에요";
}

type Screen = "home" | "entering" | "path" | "forest" | "writing" | "saved" | "archive-detail";
type Tab = "forest" | "archive" | "report";
type MoodChoice = "bright" | "calm" | "heavy";
type ReportMode = "list" | "detail";

type Character = {
  id: string;
  name: string;
  emotion: string;
  color: string;
  promptPool: string[];
  idleMessages: string[];
  image: string;
  profile: string;
  personality: string;
  likes: string;
  birthday: string;
  keywords: string[];
};

type DiaryRecord = {
  id: string;
  date: string;
  characterId: string;
  character: string;
  emotion: string;
  question: string;
  answer: string;
  createdAt: number;
};

type AppState = {
  records: DiaryRecord[];
  todayCharacterIdx: number | null;
  todayDate: string;
  todayDone?: string | null;
  todayMood?: MoodChoice | null;
  todayQuestion?: string | null;
  todayIdleMessage?: string | null;
  todayDraft?: string | null;
};

const STORAGE_KEY = "ringing-diary-v5";
const ARCHIVE_PAGE_SIZE = 8;
const TOTAL_FRIEND_COUNT = 5;

const characters: Character[] = [
  {
    id: "lucky",
    name: "럭키",
    emotion: "행운",
    color: "#ffd86a",
    promptPool: [
      "오늘의 행운을 하나 알려줄래?",
      "오늘 조금이라도 반짝였던 순간이 있었어?",
      "생각보다 괜찮았던 장면이 있다면 들려줘.",
    ],
    idleMessages: [
      "오늘은 행복이 가득한 하루네 :)",
      "작은 행운들이 네 곁에 오래 머물렀어.",
      "반짝이는 기분이 아직 남아 있는 것 같아.",
    ],
    image: luckyImage,
    profile: "작고 반짝이는 행운을 잘 찾아내는 친구예요.",
    personality: "해맑고 가벼워요. 사소한 기쁨도 크게 반겨줘요.",
    likes: "반짝이는 돌, 따뜻한 햇살, 복슬한 구름",
    birthday: "3월 21일",
    keywords: ["행운", "햇살", "반짝임"],
  },
  {
    id: "gomam",
    name: "고맘",
    emotion: "고마움",
    color: "#fff3d4",
    promptPool: [
      "오늘 하루,\n제일 고마운 사람이 지금 누구인 것 같아요?",
      "오늘 마음이 포근해진 순간이 있었을까?",
      "문득 떠오르는 고마운 장면이 있다면 말해줘.",
    ],
    idleMessages: [
      "마음 한쪽이 포근해 보여.",
      "오늘은 다정한 기억이 남았구나.",
      "고마운 마음이 천천히 번진 하루였네.",
    ],
    image: gomamImage,
    profile: "고마운 마음을 천천히 꺼내 보게 해주는 친구예요.",
    personality: "다정하고 차분해요. 마음속 이야기를 조용히 기다려줘요.",
    likes: "따뜻한 차, 손편지, 오래 기억나는 다정함",
    birthday: "9월 9일",
    keywords: ["고마움", "포근함", "다정함"],
  },
  {
    id: "dune",
    name: "두운",
    emotion: "용기",
    color: "#ffd3a5",
    promptPool: [
      "오늘 스스로 꽤 괜찮았다고 느낀 순간이 있었어?",
      "조금 망설였지만 해낸 일이 있다면 들려줘.",
      "오늘의 너를 칭찬해주고 싶은 장면은 뭐야?",
    ],
    idleMessages: [
      "오늘의 너는 생각보다 단단했어.",
      "작은 용기가 하루를 잘 이끌어줬네.",
      "네가 해낸 마음이 얼굴에 남아 있어.",
    ],
    image: luckyImage,
    profile: "머뭇거리는 순간에도 한 걸음을 떼게 해주는 친구예요.",
    personality: "씩씩하고 낙천적이에요. 작아 보여도 응원의 힘이 커요.",
    likes: "운동화 끈 묶기, 해 질 무렵 산책, 바람이 센 언덕",
    birthday: "6월 3일",
    keywords: ["용기", "응원", "한걸음"],
  },
  {
    id: "moru",
    name: "모루",
    emotion: "차분함",
    color: "#c6d8d2",
    promptPool: [
      "오늘 마음이 잠깐이라도 조용해졌던 순간이 있었어?",
      "숨을 천천히 고르게 만든 장면이 있었다면?",
      "복잡한 하루 속에서 잠깐 멈춘 순간을 들려줘.",
    ],
    idleMessages: [
      "조용한 숨이 네 안에 잘 남아 있네.",
      "오늘은 차분한 결이 오래 이어졌구나.",
      "마음이 조금은 가지런해진 하루였어.",
    ],
    image: gomamImage,
    profile: "복잡한 마음을 조금 정리해보게 돕는 친구예요.",
    personality: "말수가 적고 고요해요. 대신 오래 곁을 지켜줘요.",
    likes: "고요한 새벽, 정리된 책상, 잔잔한 물결",
    birthday: "11월 14일",
    keywords: ["차분함", "숨고르기", "고요"],
  },
  {
    id: "hari",
    name: "하리",
    emotion: "위로",
    color: "#d9d1ff",
    promptPool: [
      "오늘 조금 힘들었던 마음이 있다면 여기 놓고 가도 괜찮아.",
      "괜찮지 않았던 순간이 있었다면 천천히 들려줘.",
      "오늘 마음이 지친 장면이 있었다면 같이 보고 싶어.",
    ],
    idleMessages: [
      "수고했어. 오늘은 그것만으로도 충분해.",
      "마음이 애쓴 흔적이 보여. 잘 버텨냈어.",
      "오늘의 너를 조금 더 다정하게 봐도 괜찮아.",
    ],
    image: gomamImage,
    profile: "마음이 무거운 날에도 조용히 옆에 앉아주는 친구예요.",
    personality: "섬세하고 다정해요. 서두르지 않고 마음을 받아줘요.",
    likes: "폭신한 담요, 비 온 뒤 냄새, 따뜻한 조명",
    birthday: "1월 27일",
    keywords: ["위로", "다정함", "휴식"],
  },
];

function getCharacterById(characterId: string) {
  return characters.find((character) => character.id === characterId) ?? null;
}

function getCharacterFromRecord(record: Pick<DiaryRecord, "characterId" | "character">) {
  return getCharacterById(record.characterId) ?? characters.find((character) => character.name === record.character) ?? null;
}

function pickFromPool(items: string[]) {
  return items[Math.floor(Math.random() * items.length)] ?? "";
}

function getTodayDate(): string {
  return new Date().toLocaleDateString("en-CA");
}

function getKoreanDateLabel(dateText: string): string {
  const date = new Date(`${dateText}T00:00:00`);
  const weekday = new Intl.DateTimeFormat("ko-KR", { weekday: "long" }).format(date);
  const month = date.getMonth() + 1;
  const day = date.getDate();
  return `${month}월 ${day}일 ${weekday}`;
}

function getArchiveNoteVariant(dateText: string): string {
  const variants = ["note-blush", "note-mist", "note-sand", "note-sage", "note-lilac"];
  const seed = dateText.split("").reduce((sum, char) => sum + char.charCodeAt(0), 0);
  return variants[seed % variants.length];
}

function getWeekDates(dateText: string): string[] {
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

function isSafeIndex(value: unknown): value is number {
  return (
    typeof value === "number" &&
    Number.isInteger(value) &&
    value >= 0 &&
    value < characters.length
  );
}

function isSafeMood(value: unknown): value is MoodChoice {
  return value === "bright" || value === "calm" || value === "heavy";
}

function pickWeightedCharacter(mood: MoodChoice): number {
  const weights =
    mood === "bright"
      ? [34, 24, 24, 10, 8]
      : mood === "calm"
        ? [16, 24, 18, 26, 16]
        : [8, 16, 12, 24, 40];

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

function getPersistedState(): AppState {
  const today = getTodayDate();
  let raw: {
    records?: unknown;
    todayDate?: unknown;
    todayCharacterIdx?: unknown;
    todayDone?: unknown;
    todayPath?: unknown;
    todayMood?: unknown;
    todayQuestion?: unknown;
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

  const todayCharacterIdx =
    raw.todayDate === today && isSafeIndex(raw.todayCharacterIdx)
      ? raw.todayCharacterIdx
      : null;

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
            ? "bright"
            : raw.todayPath === "trail"
              ? "heavy"
              : null
        : null,
    todayQuestion: raw.todayDate === today && typeof raw.todayQuestion === "string" ? raw.todayQuestion : null,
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

function saveState(state: AppState) {
  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify({
      ...state,
      todayDate: getTodayDate(),
      todayDone: state.todayDone ?? null,
    }),
  );
}

function App() {
  const isBrowserPreview = typeof window !== "undefined" && window.location.hostname === "localhost";
  const [screen, setScreen] = useState<Screen>("home");
  const [activeTab, setActiveTab] = useState<Tab>("forest");
  const [timeOfDay] = useState(getTimeOfDay);
  const [appState, setAppState] = useState<AppState>(getPersistedState);
  const [showCharacter, setShowCharacter] = useState(false);
  const [showBubble, setShowBubble] = useState(false);
  const [showCTA, setShowCTA] = useState(false);
  const [answer, setAnswer] = useState("");
  const [error, setError] = useState("");
  const [selectedReportFriend, setSelectedReportFriend] = useState<string | null>(null);
  const [reportMode, setReportMode] = useState<ReportMode>("list");
  const [selectedRecordId, setSelectedRecordId] = useState<string | null>(null);
  const [isEditingRecord, setIsEditingRecord] = useState(false);
  const [isRecordMenuOpen, setIsRecordMenuOpen] = useState(false);
  const [archivePage, setArchivePage] = useState(1);

  const todayChar = appState.todayCharacterIdx !== null ? characters[appState.todayCharacterIdx] : null;
  const isTodayDone = appState.todayDone === appState.todayDate;
  const todayQuestion = appState.todayQuestion ?? (todayChar ? pickFromPool(todayChar.promptPool) : "");
  const todayIdleMessage = appState.todayIdleMessage ?? (todayChar ? pickFromPool(todayChar.idleMessages) : "");
  const todayDateLabel = getKoreanDateLabel(appState.todayDate);

  const todayRecord = useMemo(
    () => appState.records.filter((record) => record.date === appState.todayDate).slice(-1)[0],
    [appState],
  );

  const sortedRecords = useMemo(
    () => [...appState.records].sort((a, b) => b.createdAt - a.createdAt),
    [appState.records],
  );

  const weeklyRecords = useMemo(() => {
    return getWeekDates(appState.todayDate).map((date) => {
      const dayRecords = appState.records.filter((record) => record.date === date);
      return {
        date,
        count: dayRecords.length,
        emotion: dayRecords[dayRecords.length - 1]?.emotion ?? null,
      };
    });
  }, [appState.records, appState.todayDate]);

  const metFriends = useMemo(() => {
    const metIds = new Set(
      appState.records
        .map((record) => getCharacterFromRecord(record)?.id)
        .filter((characterId): characterId is string => typeof characterId === "string"),
    );
    return characters.filter((character) => metIds.has(character.id));
  }, [appState.records]);

  const metFriendNames = useMemo(
    () => new Set(metFriends.map((friend) => friend.name)),
    [metFriends],
  );

  const totalArchivePages = Math.max(1, Math.ceil(sortedRecords.length / ARCHIVE_PAGE_SIZE));
  const pagedRecords = useMemo(() => {
    const startIndex = (archivePage - 1) * ARCHIVE_PAGE_SIZE;
    return sortedRecords.slice(startIndex, startIndex + ARCHIVE_PAGE_SIZE);
  }, [archivePage, sortedRecords]);

  const reportFriend =
    characters.find((character) => character.name === selectedReportFriend) ??
    metFriends[0] ??
    null;

  const todayRecordText = todayRecord?.answer ?? "";
  const selectedRecord = sortedRecords.find((record) => record.id === selectedRecordId) ?? null;
  const showTabs =
    screen !== "entering" &&
    screen !== "path" &&
    screen !== "writing" &&
    !(activeTab === "forest" && screen === "forest" && !isTodayDone) &&
    screen !== "saved" &&
    screen !== "archive-detail";
  const forestBackdropStyle = { backgroundImage: `url(${forestBackground})` };

  const handleEnterForest = () => {
    if (screen !== "home") return;
    setScreen("entering");
    setTimeout(() => {
      setScreen(isTodayDone ? "forest" : "path");
    }, 1200);
  };

  const handleChooseMood = (mood: MoodChoice) => {
    const characterIdx = pickWeightedCharacter(mood);
    const nextState: AppState = {
      ...appState,
      todayCharacterIdx: characterIdx,
      todayMood: mood,
      todayQuestion: pickFromPool(characters[characterIdx].promptPool),
      todayIdleMessage: null,
      todayDraft: "",
    };

    setAppState(nextState);
    saveState(nextState);
    setScreen("forest");
  };

  const handleGoWriting = () => {
    if (isTodayDone || todayChar === null) return;
    setError("");
    setAnswer(appState.todayDraft ?? "");
    setScreen("writing");
  };

  const handleWritingDraftChange = (nextAnswer: string) => {
    setAnswer(nextAnswer);
    if (error) setError("");

    const nextState: AppState = {
      ...appState,
      todayDraft: nextAnswer,
    };

    setAppState(nextState);
    saveState(nextState);
  };

  const handleSave = () => {
    const trimmed = answer.trim();
    if (!trimmed) {
      setError("한 줄이라도 남겨줘요.");
      return;
    }

    if (todayChar === null) {
      return;
    }

    const record: DiaryRecord = {
      id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
      date: appState.todayDate,
      characterId: todayChar.id,
      character: todayChar.name,
      emotion: todayChar.emotion,
      question: todayQuestion,
      answer: trimmed,
      createdAt: Date.now(),
    };

    const nextRecords = [...appState.records, record];
    const nextState: AppState = {
      ...appState,
      records: nextRecords,
      todayDone: appState.todayDate,
      todayIdleMessage: pickFromPool(todayChar.idleMessages),
      todayDraft: "",
    };

    setAppState(nextState);
    saveState(nextState);
    setScreen("saved");
  };

  const handleBackToHome = () => {
    setActiveTab("forest");
    setScreen(isTodayDone ? "forest" : "home");
    setAnswer("");
    setError("");
  };

  const handleCloseWriting = () => {
    setActiveTab("forest");
    setScreen("home");
    setError("");
  };

  const handleOpenArchive = () => {
    setActiveTab("archive");
    setScreen("forest");
  };

  const handleOpenRecordDetail = (recordId: string) => {
    setSelectedRecordId(recordId);
    setIsEditingRecord(false);
    setIsRecordMenuOpen(false);
    setScreen("archive-detail");
  };

  const handleDeleteRecord = () => {
    if (selectedRecord === null) return;

    const nextRecords = appState.records.filter((record) => record.id !== selectedRecord.id);
    const nextTodayRecord = nextRecords
      .filter((record) => record.date === appState.todayDate)
      .slice(-1)[0];

    const nextState: AppState = {
      ...appState,
      records: nextRecords,
      todayDone: nextTodayRecord ? appState.todayDate : null,
    };

    setAppState(nextState);
    saveState(nextState);
    setSelectedRecordId(null);
    setIsEditingRecord(false);
    setIsRecordMenuOpen(false);
    setScreen("forest");
  };

  const handleSaveRecordEdit = () => {
    if (selectedRecord === null) return;

    const trimmed = answer.trim();
    if (!trimmed) {
      setError("한 줄이라도 남겨줘요.");
      return;
    }

    const nextRecords = appState.records.map((record) =>
      record.id === selectedRecord.id ? { ...record, answer: trimmed } : record,
    );

    const nextState: AppState = {
      ...appState,
      records: nextRecords,
    };

    setAppState(nextState);
    saveState(nextState);
    setIsEditingRecord(false);
    setIsRecordMenuOpen(false);
    setError("");
    setAnswer("");
  };

  const handleSelectTab = (tab: Tab) => {
    setActiveTab(tab);
    setArchivePage(1);

    if (tab === "report") {
      setReportMode("list");
      setSelectedReportFriend((current) => current ?? metFriends[0]?.name ?? characters[0].name);
    }

    if (tab === "forest") {
      setScreen(isTodayDone ? "forest" : "home");
      return;
    }

    setScreen("forest");
  };

  // 캐릭터 등장 후 말풍선 표시
  useEffect(() => {
    if (screen === "forest") {
      const characterTimer = setTimeout(() => setShowCharacter(true), 320);
      const bubbleTimer = setTimeout(() => setShowBubble(true), 980);
      const ctaTimer = setTimeout(() => setShowCTA(true), 1380);

      return () => {
        clearTimeout(characterTimer);
        clearTimeout(bubbleTimer);
        clearTimeout(ctaTimer);
      };
    }

    setShowCharacter(false);
    setShowBubble(false);
    setShowCTA(false);
  }, [screen]);

  useEffect(() => {
    const shouldLockScroll = activeTab === "report" && reportMode === "detail";

    if (!shouldLockScroll) {
      document.body.style.overflow = "";
      return;
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [activeTab, reportMode]);

  const bottomTabBar = showTabs ? (
    <nav className="bottom-tabbar" aria-label="메인 탭">
      <button
        className={`tab-item ${activeTab === "forest" ? "is-active" : ""}`}
        onClick={() => handleSelectTab("forest")}
        type="button"
      >
        <span className="tab-icon">🌲</span>
        <span>숲</span>
      </button>
      <button
        className={`tab-item ${activeTab === "report" ? "is-active" : ""}`}
        onClick={() => handleSelectTab("report")}
        type="button"
      >
        <span className="tab-icon">🦊</span>
        <span>친구들</span>
      </button>
      <button
        className={`tab-item ${activeTab === "archive" ? "is-active" : ""}`}
        onClick={() => handleSelectTab("archive")}
        type="button"
      >
        <span className="tab-icon">✏️</span>
        <span>기록장</span>
      </button>
    </nav>
  ) : null;

  // 홈 화면 - 숲 입구
  if (activeTab === "forest" && (screen === "home" || screen === "entering")) {
    return (
      <>
        <div
          className={`home-screen with-tabbar image-backed ${timeOfDay} ${screen === "entering" ? "entering" : ""}`}
          style={forestBackdropStyle}
        >
          {!isTodayDone && todayChar !== null ? (
            <>
              <div className="home-copy">
                <p className="home-date">{todayDateLabel}</p>
                <p className="home-subtitle">숲에 오늘의 친구가 놀러 와 있어요</p>
              </div>
              <div className="scene-bubble home-guest-bubble">
                <p className="scene-bubble-name">
                  <span className="scene-bubble-label">오늘의 친구</span>
                  <span className={`scene-bubble-character is-${todayChar.id}`}>{todayChar.name}</span>
                </p>
                <p className="scene-bubble-text">{todayQuestion}</p>
              </div>
              <div className="home-guest-wrap">
                <img className="forest-character bounce-in" src={todayChar.image} alt={todayChar.name} />
              </div>
              <button className="primary-button home-enter-button" onClick={handleGoWriting} type="button">
                오늘의 마음 들려주기
              </button>
            </>
          ) : (
            <>
              <div className="home-copy">
                <p className="home-date">{todayDateLabel}</p>
                <p className="home-subtitle">마음이 뜨거나 가라앉을 때 찾아와 주세요</p>
              </div>

              <div
                className={`forest-door ${screen === "entering" ? "door-opening" : ""}`}
                onClick={screen === "home" ? handleEnterForest : undefined}
              >
                <img className="door-image" src={doorImage} alt="숲 속 마을 문" />
              </div>

              <p className="enter-text">
                {screen === "entering" ? "친구를 찾는 중..." : "숲 속 마을"}
              </p>

              <button className="primary-button home-enter-button" onClick={screen === "home" ? handleEnterForest : undefined} type="button">
                친구 만나러 가기
              </button>

              {isTodayDone ? (
                <>
                  <p className="today-done">오늘은 이미 기록했어요. 내일의 친구가 기다릴 거예요.</p>
                  <button className="outline-button" onClick={handleOpenArchive} type="button">
                    보관함 보기
                  </button>
                </>
              ) : null}
            </>
          )}
        </div>
        {bottomTabBar}
      </>
    );
  }

  if (activeTab === "forest" && screen === "path") {
    return (
      <>
        <div className={`forest-screen with-tabbar image-backed ${timeOfDay}`} style={forestBackdropStyle}>
          <div className="path-screen">
            <button className="path-back-button" onClick={handleBackToHome} type="button" aria-label="뒤로가기">
              ←
            </button>
            <p className="path-kicker">오늘은 어떤 길로 가볼까?</p>
            <div className="path-grid">
              <button className="path-card meadow" onClick={() => handleChooseMood("bright")} type="button">
                <span className="path-icon">☀️</span>
                <strong>마음이 맑아요</strong>
                <span>오늘은 가볍고 반짝이는 쪽에 가까워요.</span>
              </button>
              <button className="path-card trail" onClick={() => handleChooseMood("calm")} type="button">
                <span className="path-icon">🌿</span>
                <strong>마음이 차분해요</strong>
                <span>조용히 숨을 고르고 싶은 기분이에요.</span>
              </button>
              <button className="path-card trail" onClick={() => handleChooseMood("heavy")} type="button">
                <span className="path-icon">☁️</span>
                <strong>마음이 조금 무거워요</strong>
                <span>오늘은 다정한 위로가 더 필요할 것 같아요.</span>
              </button>
            </div>
          </div>
        </div>
        {bottomTabBar}
      </>
    );
  }

  // 숲속 화면 - 오늘의 친구
  if (activeTab === "forest" && screen === "forest" && todayChar !== null) {
    return (
      <>
        <div className={`forest-screen forest-scene with-tabbar image-backed ${timeOfDay}`} style={forestBackdropStyle}>
          {!isTodayDone ? (
            <button
              className="forest-back-button"
              onClick={() => {
                setScreen("path");
                setShowCharacter(false);
                setShowBubble(false);
                setShowCTA(false);
              }}
              type="button"
              aria-label="뒤로가기"
            >
              ←
            </button>
          ) : null}
          {!isTodayDone ? <p className="forest-date">{getKoreanDateLabel(appState.todayDate)}</p> : null}

          {showBubble ? (
            <div className="scene-bubble bubble-pop">
              <p className="scene-bubble-name">
                <span className="scene-bubble-label">오늘의 친구</span>
                <span className={`scene-bubble-character is-${todayChar.id}`}>{todayChar.name}</span>
              </p>
              <p className="scene-bubble-text">
                {isTodayDone ? todayIdleMessage : todayQuestion}
              </p>
            </div>
          ) : <div className="scene-bubble-placeholder" />}

          <div className="forest-character-area">
            {showCharacter ? (
              <img className="forest-character bounce-in" src={todayChar.image} alt={todayChar.name} />
            ) : (
              <div className="forest-character-placeholder" />
            )}
          </div>

          {!isTodayDone && showCTA ? (
            <div className="scene-cta cta-fade-in">
              <button className="primary-button" onClick={handleGoWriting} type="button">
                오늘의 마음 들려주기
              </button>
            </div>
          ) : null}
        </div>
        {bottomTabBar}
      </>
    );
  }

  // 기록 입력 화면
  if (screen === "writing" && todayChar !== null) {
    const hasAnswer = answer.trim().length > 0;

    return (
      <div className={`writing-screen writing-scene image-backed ${timeOfDay}`} style={forestBackdropStyle}>
        <div className="writing-header">
          <button className="writing-close" onClick={handleCloseWriting} type="button" aria-label="닫기">
            x
          </button>
        </div>
        <div className="writing-copy">
          <div className="writing-question-card">
            <p className="writing-question-date">{todayDateLabel}</p>
            <p className="writing-question">{todayQuestion}</p>
          </div>
        </div>
        <div className="writing-input-wrap">
          <textarea
            className="journal-input minimal"
            value={answer}
            onChange={(event) => handleWritingDraftChange(event.target.value)}
            rows={2}
            placeholder="짧게 한두 줄이면 충분해요."
          />
        </div>
        {error ? <p className="error-text floating">{error}</p> : null}
        <div className={`writing-save-wrap ${hasAnswer ? "is-visible" : ""}`}>
          <button className="primary-button writing-save" onClick={handleSave} type="button">
            저장하기
          </button>
        </div>
      </div>
    );
  }

  // 저장 완료 화면
  if (screen === "saved" && todayChar !== null) {
    return (
      <>
        <div className={`saved-screen saved-scene image-backed ${timeOfDay}`} style={forestBackdropStyle}>
          <div className="saved-character-area">
            <img className="forest-character bounce-in" src={todayChar.image} alt={todayChar.name} />
          </div>
          <div className="scene-bubble saved-bubble bubble-pop">
            <p className="scene-bubble-name">
              <span className="scene-bubble-label">오늘의 친구</span>
              <span className={`scene-bubble-character is-${todayChar.id}`}>{todayChar.name}</span>
            </p>
            <p className="scene-bubble-text">고마워, 잘 들었어.</p>
          </div>
          <div className="scene-cta saved-cta">
            <button className="primary-button" onClick={handleOpenArchive} type="button">
              보관함 보기
            </button>
            <button className="outline-button" onClick={handleBackToHome} type="button">
              나가기
            </button>
          </div>
        </div>
      </>
    );
  }

  if (activeTab === "archive" && screen !== "archive-detail") {
    return (
      <>
        <div className={`archive-screen with-tabbar ${timeOfDay}`}>
          <div className="archive-header">
            <div>
              <p className="screen-title">보관함</p>
              <p className="archive-subtitle">지금까지 숲에 남긴 마음들이에요.</p>
            </div>
          </div>

          {appState.records.length === 0 ? (
            <p className="empty-text">아직 기록이 없어요.</p>
          ) : (
            <ul className="archive-list">
              {pagedRecords.map((record) => (
                <li className={`archive-item ${getArchiveNoteVariant(record.date)}`} key={record.id}>
                  <button className="archive-note-button" onClick={() => handleOpenRecordDetail(record.id)} type="button">
                    <div className="archive-note-top">
                      <p className="archive-date">{record.date}</p>
                      <img
                        className="archive-thumb"
                        src={getCharacterFromRecord(record)?.image ?? luckyImage}
                        alt={record.character}
                      />
                    </div>
                    <p className="archive-answer note-text">{record.answer}</p>
                  </button>
                </li>
              ))}
            </ul>
          )}

          {sortedRecords.length > ARCHIVE_PAGE_SIZE ? (
            <div className="archive-pagination">
              <button
                className="outline-button archive-page-button"
                disabled={archivePage === 1}
                onClick={() => setArchivePage((current) => Math.max(1, current - 1))}
                type="button"
              >
                이전
              </button>
              <p className="archive-page-indicator">
                {archivePage} / {totalArchivePages}
              </p>
              <button
                className="outline-button archive-page-button"
                disabled={archivePage === totalArchivePages}
                onClick={() => setArchivePage((current) => Math.min(totalArchivePages, current + 1))}
                type="button"
              >
                다음
              </button>
            </div>
          ) : null}

        </div>
        {bottomTabBar}
      </>
    );
  }

  if (screen === "archive-detail" && selectedRecord !== null) {
    const recordCharacter =
      getCharacterById(selectedRecord.characterId) ?? characters[0];
    const draftValue = isEditingRecord ? answer : selectedRecord.answer;

    return (
      <>
        <div className={`archive-screen report-detail-screen with-tabbar ${timeOfDay}`}>
          <div className="report-detail-header">
            {isBrowserPreview ? (
              <button
                className="report-detail-back"
                onClick={() => {
                  setScreen("forest");
                  setIsEditingRecord(false);
                  setIsRecordMenuOpen(false);
                  setAnswer("");
                  setError("");
                }}
                type="button"
                aria-label="뒤로가기"
              >
                ←
              </button>
            ) : null}
            <p className="report-detail-title">남긴 마음</p>
            {isEditingRecord ? (
              <div className="record-edit-actions">
                <button
                  className="record-header-button"
                  onClick={() => {
                    setIsEditingRecord(false);
                    setAnswer("");
                    setError("");
                  }}
                  type="button"
                >
                  취소
                </button>
              </div>
            ) : (
              <div className="record-menu-wrap">
                <button
                  className="record-menu-trigger"
                  onClick={() => setIsRecordMenuOpen((current) => !current)}
                  type="button"
                  aria-label="더보기"
                >
                  …
                </button>
                {isRecordMenuOpen ? (
                  <div className="record-menu-popover">
                    <button
                      className="record-menu-item"
                      onClick={() => {
                        setIsEditingRecord(true);
                        setIsRecordMenuOpen(false);
                        setAnswer(selectedRecord.answer);
                      }}
                      type="button"
                    >
                      수정하기
                    </button>
                    <button className="record-menu-item is-danger" onClick={handleDeleteRecord} type="button">
                      삭제하기
                    </button>
                  </div>
                ) : null}
              </div>
            )}
          </div>

          <section className="report-card archive-detail-card">
            <div className="archive-detail-top">
              <img className="friend-profile-image" src={recordCharacter.image} alt={recordCharacter.name} />
              <div className="archive-detail-meta">
                <p className="friend-profile-name">{recordCharacter.name}</p>
                <p className="archive-detail-date">{getKoreanDateLabel(selectedRecord.date)}</p>
              </div>
            </div>

            <div className="archive-detail-section">
              <p className="archive-detail-label">친구가 건넨 질문</p>
              <p className="archive-detail-question">{selectedRecord.question}</p>
            </div>

            <div className="archive-detail-section">
              <p className="archive-detail-label">내가 남긴 마음</p>
              {isEditingRecord ? (
                <>
                  <textarea
                    className="journal-input archive-edit-input"
                    value={draftValue}
                    onChange={(event) => {
                      setAnswer(event.target.value);
                      if (error) setError("");
                    }}
                    rows={5}
                  />
                  {error ? <p className="error-text">{error}</p> : null}
                </>
              ) : (
                <p className="archive-detail-answer">{selectedRecord.answer}</p>
              )}
            </div>
          </section>
        </div>
        {bottomTabBar}
      </>
    );
  }

  return (
    <>
      <div className={`report-screen with-tabbar ${timeOfDay}`}>
        <div className="report-hero">
          <p className="screen-title">친구들</p>
          <p className="report-caption">숲에서 만난 친구들을 모아봤어요.</p>
        </div>

        <section className="report-card">
          <p className="report-card-label">친구 도감</p>
          <div className="friend-grid">
            {characters.slice(0, TOTAL_FRIEND_COUNT).map((friend) =>
              metFriendNames.has(friend.name) ? (
                <button
                  className="friend-grid-card"
                  key={friend.id}
                  onClick={() => {
                    setSelectedReportFriend(friend.name);
                    setReportMode("detail");
                  }}
                  type="button"
                >
                  <img className="friend-grid-image" src={friend.image} alt={friend.name} />
                  <span className="friend-grid-name">{friend.name}</span>
                </button>
              ) : (
                <div className="friend-grid-card is-locked" key={friend.name}>
                  <span className="hidden-friend-mark">?</span>
                </div>
              ),
            )}
          </div>
        </section>
      </div>
      {reportMode === "detail" && reportFriend ? (
        <div
          className="friend-modal-dim"
          onClick={() => setReportMode("list")}
          role="presentation"
        >
          <section
            className="friend-modal-card"
            onClick={(event) => event.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-label={`${reportFriend.name} 소개`}
          >
            <div className="friend-profile-hero">
              <img className="friend-profile-image large" src={reportFriend.image} alt={reportFriend.name} />
              <p className="friend-profile-name">{reportFriend.name}</p>
              <p className="friend-profile-emotion">{reportFriend.emotion}</p>
              <div className="friend-keywords centered">
                {reportFriend.keywords.map((keyword) => (
                  <span className="friend-keyword-chip" key={keyword}>
                    #{keyword}
                  </span>
                ))}
              </div>
            </div>
            <div className="friend-profile-copy">
              <p className="friend-profile-text">{reportFriend.profile}</p>
              <p className="friend-profile-text">{reportFriend.personality}</p>
              <div className="friend-fact-list">
                <p className="friend-fact-item">
                  <span className="friend-fact-label">좋아하는 것</span>
                  <span>{reportFriend.likes}</span>
                </p>
                <p className="friend-fact-item">
                  <span className="friend-fact-label">생일</span>
                  <span>{reportFriend.birthday}</span>
                </p>
              </div>
            </div>
          </section>
        </div>
      ) : null}
      {bottomTabBar}
    </>
  );
}

export default App;
