import { useEffect, useMemo, useState } from "react";
import "./App.css";
import forestBackground from "../../assets/background/background-forest.png";
import gomamImage from "../../assets/charcater/gomam.png";
import luckyImage from "../../assets/charcater/lucky.png";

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
type PathChoice = "meadow" | "trail";
type ReportMode = "list" | "detail";

type Character = {
  name: string;
  emotion: string;
  color: string;
  question: string;
  image: string;
  idleMessage: string;
  profile: string;
  personality: string;
  likes: string;
  birthday: string;
  keywords: string[];
};

type DiaryRecord = {
  id: string;
  date: string;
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
  todayPath?: PathChoice | null;
};

const STORAGE_KEY = "ringing-diary-v4";
const TOTAL_FRIEND_COUNT = 5;

const characters: Character[] = [
  {
    name: "럭키",
    emotion: "행운",
    color: "#ffd86a",
    question: "오늘의 행운을 하나 알려줄래?",
    image: luckyImage,
    idleMessage: "오늘은 행복이 가득한 하루네 :)",
    profile: "작고 반짝이는 행운을 잘 찾아내는 친구예요.",
    personality: "해맑고 가벼워요. 사소한 기쁨도 크게 반겨줘요.",
    likes: "반짝이는 돌, 따뜻한 햇살, 복슬한 구름",
    birthday: "3월 21일",
    keywords: ["행운", "햇살", "반짝임"],
  },
  {
    name: "고맘",
    emotion: "고마움",
    color: "#fff3d4",
    question: "오늘 하루,\n제일 고마운 사람이 지금 누구인 것 같아요?",
    image: gomamImage,
    idleMessage: "마음 한쪽이 포근해 보여.",
    profile: "고마운 마음을 천천히 꺼내 보게 해주는 친구예요.",
    personality: "다정하고 차분해요. 마음속 이야기를 조용히 기다려줘요.",
    likes: "따뜻한 차, 손편지, 오래 기억나는 다정함",
    birthday: "9월 9일",
    keywords: ["고마움", "포근함", "다정함"],
  },
];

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

function isSafeIndex(value: unknown): value is number {
  return (
    typeof value === "number" &&
    Number.isInteger(value) &&
    value >= 0 &&
    value < characters.length
  );
}

function isSafePath(value: unknown): value is PathChoice {
  return value === "meadow" || value === "trail";
}

function pickWeightedCharacter(path: PathChoice): number {
  const weights = path === "meadow" ? [72, 28] : [32, 68];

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
    todayPath: raw.todayDate === today && isSafePath(raw.todayPath) ? raw.todayPath : null,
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
  const [screen, setScreen] = useState<Screen>("home");
  const [activeTab, setActiveTab] = useState<Tab>("forest");
  const [timeOfDay] = useState(getTimeOfDay);
  const [appState, setAppState] = useState<AppState>(getPersistedState);
  const [showBubble, setShowBubble] = useState(false);
  const [answer, setAnswer] = useState("");
  const [error, setError] = useState("");
  const [selectedReportFriend, setSelectedReportFriend] = useState<string | null>(null);
  const [reportMode, setReportMode] = useState<ReportMode>("list");
  const [selectedRecordId, setSelectedRecordId] = useState<string | null>(null);
  const [isEditingRecord, setIsEditingRecord] = useState(false);
  const [isRecordMenuOpen, setIsRecordMenuOpen] = useState(false);

  const todayChar = appState.todayCharacterIdx !== null ? characters[appState.todayCharacterIdx] : null;
  const isTodayDone = appState.todayDone === appState.todayDate;

  const todayRecord = useMemo(
    () => appState.records.filter((record) => record.date === appState.todayDate).slice(-1)[0],
    [appState],
  );

  const sortedRecords = useMemo(
    () => [...appState.records].sort((a, b) => b.createdAt - a.createdAt),
    [appState.records],
  );

  const weeklyRecords = useMemo(() => {
    const today = new Date(`${appState.todayDate}T00:00:00`);
    const days = Array.from({ length: 7 }, (_, index) => {
      const date = new Date(today);
      date.setDate(today.getDate() - (6 - index));
      return date.toLocaleDateString("en-CA");
    });

    return days.map((date) => {
      const dayRecords = appState.records.filter((record) => record.date === date);
      return {
        date,
        count: dayRecords.length,
        emotion: dayRecords[dayRecords.length - 1]?.emotion ?? null,
      };
    });
  }, [appState.records, appState.todayDate]);

  const metFriends = useMemo(() => {
    const metNames = new Set(appState.records.map((record) => record.character));
    return characters.filter((character) => metNames.has(character.name));
  }, [appState.records]);

  const metFriendNames = useMemo(
    () => new Set(metFriends.map((friend) => friend.name)),
    [metFriends],
  );

  const reportFriend =
    characters.find((character) => character.name === selectedReportFriend) ??
    metFriends[0] ??
    null;

  const todayRecordText = todayRecord?.answer ?? "";
  const selectedRecord = sortedRecords.find((record) => record.id === selectedRecordId) ?? null;
  const showTabs =
    screen !== "entering" &&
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

  const handleChoosePath = (path: PathChoice) => {
    const characterIdx = pickWeightedCharacter(path);
    const nextState: AppState = {
      ...appState,
      todayCharacterIdx: characterIdx,
      todayPath: path,
    };

    setAppState(nextState);
    saveState(nextState);
    setScreen("forest");
  };

  const handleGoWriting = () => {
    if (isTodayDone || todayChar === null) return;
    setError("");
    setAnswer("");
    setScreen("writing");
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
      character: todayChar.name,
      emotion: todayChar.emotion,
      question: todayChar.question,
      answer: trimmed,
      createdAt: Date.now(),
    };

    const nextRecords = [...appState.records, record];
    const nextState: AppState = {
      ...appState,
      records: nextRecords,
      todayDone: appState.todayDate,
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
      const timer = setTimeout(() => setShowBubble(true), 800);
      return () => clearTimeout(timer);
    }

    setShowBubble(false);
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
        className={`tab-item ${activeTab === "archive" ? "is-active" : ""}`}
        onClick={() => handleSelectTab("archive")}
        type="button"
      >
        <span className="tab-icon">📚</span>
        <span>보관함</span>
      </button>
      <button
        className={`tab-item ${activeTab === "report" ? "is-active" : ""}`}
        onClick={() => handleSelectTab("report")}
        type="button"
      >
        <span className="tab-icon">🌿</span>
        <span>친구들</span>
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
          <p className="greeting">{getGreeting(timeOfDay)}</p>

          <div
            className={`forest-door ${screen === "entering" ? "door-opening" : ""}`}
            onClick={screen === "home" ? handleEnterForest : undefined}
          >
            <div className="door-arch">
              <div className="door-inner">
                <div className="door-handle" />
              </div>
            </div>
          </div>

          <p className="enter-text">
            {screen === "entering" ? "숲으로 들어가는 중..." : "숲으로 들어가기"}
          </p>

          {isTodayDone ? (
            <>
              <p className="today-done">오늘은 이미 기록했어요. 내일의 친구가 기다릴 거예요.</p>
              <button className="outline-button" onClick={handleOpenArchive} type="button">
                보관함 보기
              </button>
            </>
          ) : null}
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
            <p className="path-kicker">오늘은 어떤 길로 가볼까?</p>
            <div className="path-grid">
              <button className="path-card meadow" onClick={() => handleChoosePath("meadow")} type="button">
                <span className="path-icon">☀️</span>
                <strong>따뜻한 들판 길</strong>
                <span>햇살이 오래 머무는 쪽으로 걸어가요.</span>
              </button>
              <button className="path-card trail" onClick={() => handleChoosePath("trail")} type="button">
                <span className="path-icon">🌙</span>
                <strong>차분한 오솔길</strong>
                <span>조용히 숨을 고를 수 있는 쪽으로 가요.</span>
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
          <p className="forest-date">{getKoreanDateLabel(appState.todayDate)}</p>

          {showBubble ? (
            <div className="scene-bubble bubble-pop">
              <p className="scene-bubble-name">오늘의 친구 {todayChar.name}</p>
              <p className="scene-bubble-text">
                {isTodayDone ? todayChar.idleMessage : todayChar.question}
              </p>
            </div>
          ) : <div className="scene-bubble-placeholder" />}

          <div className="forest-character-area">
            <img className="forest-character bounce-in" src={todayChar.image} alt={todayChar.name} />
          </div>

          {isTodayDone ? (
            <div className="weekly-summary-card" aria-label="이번 주 기록">
              <div className="weekly-summary-dots">
                {weeklyRecords.map((item) => (
                  <span
                    className={`weekly-summary-dot ${item.count > 0 ? "is-filled" : ""}`}
                    key={item.date}
                  />
                ))}
              </div>
              <div className="weekly-summary-days">
                {["월", "화", "수", "목", "금", "토", "일"].map((day) => (
                  <span className="weekly-summary-day" key={day}>
                    {day}
                  </span>
                ))}
              </div>
            </div>
          ) : null}

          {!isTodayDone ? (
            <div className="scene-cta">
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
          <p className="writing-date">{getKoreanDateLabel(appState.todayDate)}</p>
          <button className="writing-close" onClick={handleBackToHome} type="button" aria-label="닫기">
            x
          </button>
        </div>
        <div className="writing-copy">
          <p className="writing-character-name">{todayChar.name}</p>
          <p className="writing-question">{todayChar.question}</p>
        </div>
        <div className="writing-input-wrap">
          <textarea
            className="journal-input minimal"
            value={answer}
            onChange={(event) => {
              setAnswer(event.target.value);
              if (error) setError("");
            }}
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
            <p className="scene-bubble-name">오늘의 친구 {todayChar.name}</p>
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
              {sortedRecords.map((record) => (
                <li className={`archive-item ${getArchiveNoteVariant(record.date)}`} key={record.id}>
                  <button className="archive-note-button" onClick={() => handleOpenRecordDetail(record.id)} type="button">
                    <div className="archive-note-top">
                      <p className="archive-date">{record.date}</p>
                      <img
                        className="archive-thumb"
                        src={characters.find((character) => character.name === record.character)?.image ?? luckyImage}
                        alt={record.character}
                      />
                    </div>
                    <p className="archive-answer note-text">{record.answer}</p>
                  </button>
                </li>
              ))}
            </ul>
          )}

          {todayRecord ? (
            <div className="today-snack">
              <p className="today-snack-title">오늘 기록</p>
              <p className="today-snack-answer">{todayRecord.answer}</p>
            </div>
          ) : null}
        </div>
        {bottomTabBar}
      </>
    );
  }

  if (screen === "archive-detail" && selectedRecord !== null) {
    const recordCharacter =
      characters.find((character) => character.name === selectedRecord.character) ?? characters[0];
    const draftValue = isEditingRecord ? answer : selectedRecord.answer;

    return (
      <>
        <div className={`archive-screen report-detail-screen with-tabbar ${timeOfDay}`}>
          <div className="report-detail-header">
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
            >
              ←
            </button>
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
                <button className="record-header-button is-primary" onClick={handleSaveRecordEdit} type="button">
                  저장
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
                  key={friend.name}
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
