import { Suspense, lazy, useEffect, useMemo, useRef, useState } from "react";
import "./App.css";
import { generateHapticFeedback, graniteEvent, share } from "@apps-in-toss/web-framework";
import { BottomTabBar } from "./components/BottomTabBar";
import { characters } from "./app/characters";
import type { AppState, DiaryRecord, MoodChoice, ReportMode, Screen, Tab } from "./app/types";
import {
  ARCHIVE_PAGE_SIZE,
  createDefaultState,
  getCharacterFromRecord,
  getPersistedState,
  getTimeOfDay,
  pickFromPool,
  pickWeightedCharacter,
  saveState,
} from "./app/utils";

const ForestTab = lazy(() =>
  import("./screens/ForestTab").then((module) => ({ default: module.ForestTab })),
);
const ArchiveTab = lazy(() =>
  import("./screens/ArchiveTab").then((module) => ({ default: module.ArchiveTab })),
);
const ArchiveDetailScreen = lazy(() =>
  import("./screens/ArchiveDetailScreen").then((module) => ({
    default: module.ArchiveDetailScreen,
  })),
);
const FriendsScreen = lazy(() =>
  import("./screens/FriendsScreen").then((module) => ({ default: module.FriendsScreen })),
);

function App() {
  const isBrowserPreview = typeof window !== "undefined" && window.location.hostname === "localhost";
  const [isBooting, setIsBooting] = useState(true);
  const [activeTab, setActiveTab] = useState<Tab>("forest");
  const [timeOfDay] = useState(getTimeOfDay);
  const [screen, setScreen] = useState<Screen>("home");
  const [appState, setAppState] = useState<AppState>(() => createDefaultState());
  const [showCharacter, setShowCharacter] = useState(false);
  const [showBubble, setShowBubble] = useState(false);
  const [showCTA, setShowCTA] = useState(false);
  const [tutorialStep, setTutorialStep] = useState(0);
  const [pendingMoodSelection, setPendingMoodSelection] = useState<MoodChoice | null>(null);
  const [answer, setAnswer] = useState("");
  const [error, setError] = useState("");
  const [selectedReportFriend, setSelectedReportFriend] = useState<string | null>(null);
  const [reportMode, setReportMode] = useState<ReportMode>("list");
  const [selectedRecordId, setSelectedRecordId] = useState<string | null>(null);
  const [isEditingRecord, setIsEditingRecord] = useState(false);
  const [isRecordMenuOpen, setIsRecordMenuOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [archivePage, setArchivePage] = useState(1);
  const didInitHistoryRef = useRef(false);
  const skipHistoryPushRef = useRef(false);

  const triggerHaptic = () => {
    void generateHapticFeedback({ type: "tickWeak" }).catch(() => {});
  };

  const todayChar = appState.todayCharacterIdx !== null ? characters[appState.todayCharacterIdx] : null;
  const isTodayDone = appState.todayDone === appState.todayDate;
  const hasMetTodayChar =
    todayChar !== null
      ? appState.records.some(
          (record) => record.characterId === todayChar.id || record.character === todayChar.name,
        )
      : false;
  const todayQuestion = appState.todayQuestion ?? (todayChar ? pickFromPool(todayChar.promptPool) : "");
  const todaySaveMessage = appState.todaySaveMessage ?? (todayChar ? pickFromPool(todayChar.saveMessages) : "");
  const todayIdleMessage = appState.todayIdleMessage ?? (todayChar ? pickFromPool(todayChar.idleMessages) : "");

  const sortedRecords = useMemo(
    () => [...appState.records].sort((a, b) => b.createdAt - a.createdAt),
    [appState.records],
  );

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

  const todayRecord =
    sortedRecords.find((record) => record.date === appState.todayDate) ?? null;

  const selectedRecord = sortedRecords.find((record) => record.id === selectedRecordId) ?? null;

  const showTabs =
    screen !== "tutorial" &&
    screen !== "entering" &&
    screen !== "path" &&
    screen !== "writing" &&
    !(activeTab === "forest" && screen === "forest" && !isTodayDone) &&
    screen !== "saved" &&
    screen !== "archive-detail";

  useEffect(() => {
    let isDisposed = false;

    async function bootstrap() {
      const persistedState = await getPersistedState();
      if (isDisposed) return;

      const initialScreen: Screen =
        !persistedState.tutorialSeen
          ? "tutorial"
          : persistedState.todayDone === persistedState.todayDate &&
              persistedState.todayCharacterIdx !== null
            ? "forest"
            : "home";

      setAppState(persistedState);
      setScreen(initialScreen);
      setIsBooting(false);
    }

    void bootstrap();

    return () => {
      isDisposed = true;
    };
  }, []);

  const handleEnterForest = () => {
    if (screen !== "home") return;
    setScreen("entering");
    window.setTimeout(() => {
      setScreen(isTodayDone ? "forest" : "path");
    }, 520);
  };

  const handleFinishTutorial = () => {
    const nextState: AppState = {
      ...appState,
      tutorialSeen: true,
    };

    setAppState(nextState);
    void saveState(nextState);
    setTutorialStep(0);
    setActiveTab("forest");
    setScreen("home");
  };

  const handleNextTutorial = () => {
    setTutorialStep((current) => {
      if (current >= 2) {
        handleFinishTutorial();
        return current;
      }

      return current + 1;
    });
  };

  const handleChooseMood = (mood: MoodChoice) => {
    setPendingMoodSelection(mood);
    triggerHaptic();

    window.setTimeout(() => {
      const characterIdx = pickWeightedCharacter(mood);
      const nextState: AppState = {
        ...appState,
        todayCharacterIdx: characterIdx,
        todayMood: mood,
        todayQuestion: pickFromPool(characters[characterIdx].promptPool),
        todayIntroSeen: false,
        todaySaveMessage: null,
        todayIdleMessage: null,
        todayDraft: "",
      };

      setAppState(nextState);
      void saveState(nextState);
      setPendingMoodSelection(null);
      setScreen("forest");
    }, 260);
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
    void saveState(nextState);
  };

  const handleSave = () => {
    const trimmed = answer.trim();
    if (!trimmed || todayChar === null) {
      if (!trimmed) setError("한 줄이라도 남겨줘요.");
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

    const nextState: AppState = {
      ...appState,
      records: [...appState.records, record],
      todayDone: appState.todayDate,
      todaySaveMessage: pickFromPool(todayChar.saveMessages),
      todayIdleMessage: pickFromPool(todayChar.idleMessages),
      todayDraft: "",
    };

    setAppState(nextState);
    void saveState(nextState);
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

  const handleFinishTodayIntro = () => {
    const nextState: AppState = {
      ...appState,
      todayIntroSeen: true,
    };

    setAppState(nextState);
    void saveState(nextState);
  };

  const handleOpenTodayRecord = () => {
    if (todayRecord === null) return;
    setActiveTab("forest");
    setSelectedRecordId(todayRecord.id);
    setIsEditingRecord(false);
    setIsRecordMenuOpen(false);
    setScreen("archive-detail");
  };

  const handleOpenRecordDetail = (recordId: string) => {
    setSelectedRecordId(recordId);
    setIsEditingRecord(false);
    setIsRecordMenuOpen(false);
    setScreen("archive-detail");
  };

  const handleRequestDeleteRecord = () => {
    if (selectedRecord === null) return;
    setIsRecordMenuOpen(false);
    setIsDeleteDialogOpen(true);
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
    void saveState(nextState);
    setSelectedRecordId(null);
    setIsEditingRecord(false);
    setIsRecordMenuOpen(false);
    setIsDeleteDialogOpen(false);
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
    void saveState(nextState);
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
      if (!appState.tutorialSeen) {
        setScreen("tutorial");
        return;
      }
      setScreen(isTodayDone ? "forest" : "home");
      return;
    }

    setScreen("forest");
  };

  useEffect(() => {
    if (screen === "forest" || screen === "saved") {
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
    if (isBooting) return;

    const nextState = {
      screen,
      activeTab,
      selectedRecordId,
      reportMode,
      selectedReportFriend,
      archivePage,
    };

    if (!didInitHistoryRef.current) {
      window.history.replaceState(nextState, "");
      didInitHistoryRef.current = true;
    } else if (skipHistoryPushRef.current) {
      skipHistoryPushRef.current = false;
    } else {
      window.history.pushState(nextState, "");
    }

    const handlePopState = (event: PopStateEvent) => {
      if (!event.state) return;
      skipHistoryPushRef.current = true;
      setScreen(event.state.screen ?? "home");
      setActiveTab(event.state.activeTab ?? "forest");
      setSelectedRecordId(event.state.selectedRecordId ?? null);
      setReportMode(event.state.reportMode ?? "list");
      setSelectedReportFriend(event.state.selectedReportFriend ?? null);
      setArchivePage(event.state.archivePage ?? 1);
      setIsEditingRecord(false);
      setIsRecordMenuOpen(false);
      setError("");
    };

    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, [isBooting, screen, activeTab, selectedRecordId, reportMode, selectedReportFriend, archivePage]);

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

  useEffect(() => {
    const isForestFlowDepth =
      activeTab === "forest" &&
      (screen === "path" || screen === "forest" || screen === "writing" || screen === "saved");
    const isArchiveDepth = screen === "archive-detail";
    const isFriendModalOpen = activeTab === "report" && reportMode === "detail";

    if (isBrowserPreview || (!isForestFlowDepth && !isArchiveDepth && !isFriendModalOpen)) {
      return;
    }

    const unsubscribe = graniteEvent.addEventListener("backEvent", {
      onEvent: () => {
        if (activeTab === "report" && reportMode === "detail") {
          setReportMode("list");
          return;
        }

        if (screen === "archive-detail") {
          setScreen(activeTab === "archive" ? "forest" : "forest");
          setSelectedRecordId(null);
          setIsEditingRecord(false);
          setIsRecordMenuOpen(false);
          setIsDeleteDialogOpen(false);
          setAnswer("");
          setError("");
          return;
        }

        if (activeTab !== "forest") {
          return;
        }

        if (screen === "writing") {
          handleCloseWriting();
          return;
        }

        if (screen === "forest" && !isTodayDone) {
          setScreen("path");
          setShowCharacter(false);
          setShowBubble(false);
          setShowCTA(false);
          return;
        }

        if (screen === "path") {
          handleBackToHome();
          return;
        }

        if (screen === "saved") {
          handleOpenArchive();
        }
      },
      onError: (eventError) => {
        console.error("backEvent error", eventError);
      },
    });

    return unsubscribe;
  }, [activeTab, reportMode, screen, isTodayDone, isBooting]);

  const handleArchiveBack = () => {
    setScreen("forest");
    setSelectedRecordId(null);
    setIsEditingRecord(false);
    setIsRecordMenuOpen(false);
    setIsDeleteDialogOpen(false);
    setAnswer("");
    setError("");
  };

  const handleStartRecordEdit = () => {
    if (selectedRecord === null) return;
    setIsEditingRecord(true);
    setIsRecordMenuOpen(false);
    setAnswer(selectedRecord.answer);
  };

  const handleCancelRecordEdit = () => {
    setIsEditingRecord(false);
    setAnswer("");
    setError("");
  };

  if (isBooting) {
    return null;
  }

  const handleOpenFriend = (name: string) => {
    triggerHaptic();
    setSelectedReportFriend(name);
    setReportMode("detail");
  };

  const handleShareRecord = async () => {
    if (selectedRecord === null) return;

    const recordCharacter =
      characters.find((character) => character.id === selectedRecord.characterId) ?? null;

    const message = [
      `${selectedRecord.date}`,
      recordCharacter ? `만난 친구 ${recordCharacter.name}` : "",
      "",
      `친구가 건넨 질문`,
      `${selectedRecord.question}`,
      "",
      `나의 이야기`,
      `${selectedRecord.answer}`,
    ]
      .filter(Boolean)
      .join("\n");

    try {
      await share({ message });
    } catch (shareError) {
      console.error("share failed", shareError);
    }
  };

  return (
    <Suspense fallback={null}>
      <>
        {activeTab === "forest" ? (
          <ForestTab
            screen={screen}
            timeOfDay={timeOfDay}
            isTodayDone={isTodayDone}
            todayChar={todayChar}
            todayDate={appState.todayDate}
            selectedMood={pendingMoodSelection ?? appState.todayMood}
            todayQuestion={todayQuestion}
            todaySaveMessage={todaySaveMessage}
            todayIdleMessage={todayIdleMessage}
            hasMetTodayChar={hasMetTodayChar}
            todayIntroSeen={appState.todayIntroSeen ?? false}
            answer={answer}
            error={error}
            tutorialStep={tutorialStep}
            showCharacter={showCharacter}
            showBubble={showBubble}
            showCTA={showCTA}
            onNextTutorial={handleNextTutorial}
            onSkipTutorial={handleFinishTutorial}
            onFinishTutorial={handleFinishTutorial}
            onEnterForest={handleEnterForest}
            onChooseMood={handleChooseMood}
            onGoWriting={handleGoWriting}
            onBackToHome={handleBackToHome}
            onBackFromForest={() => {
              setScreen("path");
              setShowCharacter(false);
              setShowBubble(false);
              setShowCTA(false);
            }}
            onCloseWriting={handleCloseWriting}
            onOpenArchive={handleOpenArchive}
            onOpenTodayRecord={handleOpenTodayRecord}
            onFinishTodayIntro={handleFinishTodayIntro}
            onSave={handleSave}
            onDraftChange={handleWritingDraftChange}
          />
        ) : null}

        {activeTab === "archive" && screen !== "archive-detail" ? (
          <ArchiveTab
            records={sortedRecords}
            pagedRecords={pagedRecords}
            archivePage={archivePage}
            totalArchivePages={totalArchivePages}
            archivePageSize={ARCHIVE_PAGE_SIZE}
            onOpenRecordDetail={handleOpenRecordDetail}
            onPrevPage={() => setArchivePage((current) => Math.max(1, current - 1))}
            onNextPage={() => setArchivePage((current) => Math.min(totalArchivePages, current + 1))}
          />
        ) : null}

        {screen === "archive-detail" && selectedRecord !== null ? (
          <ArchiveDetailScreen
            isBrowserPreview={isBrowserPreview}
            selectedRecord={selectedRecord}
            isEditingRecord={isEditingRecord}
            isRecordMenuOpen={isRecordMenuOpen}
            isDeleteDialogOpen={isDeleteDialogOpen}
            answer={answer}
            error={error}
            onBack={handleArchiveBack}
            onToggleMenu={() => setIsRecordMenuOpen((current) => !current)}
            onStartEdit={handleStartRecordEdit}
            onRequestDelete={handleRequestDeleteRecord}
            onCloseDeleteDialog={() => setIsDeleteDialogOpen(false)}
            onConfirmDelete={handleDeleteRecord}
            onCancelEdit={handleCancelRecordEdit}
            onSaveEdit={handleSaveRecordEdit}
            onShare={handleShareRecord}
            onChangeAnswer={(value) => {
              setAnswer(value);
              if (error) setError("");
            }}
          />
        ) : null}

        {activeTab === "report" ? (
          <FriendsScreen
            metFriendNames={metFriendNames}
            reportMode={reportMode}
            reportFriend={reportFriend}
            onOpenFriend={handleOpenFriend}
            onCloseModal={() => setReportMode("list")}
          />
        ) : null}

        <BottomTabBar activeTab={activeTab} onSelect={handleSelectTab} visible={showTabs} />
      </>
    </Suspense>
  );
}

export default App;
