import { useEffect, useMemo, useRef, useState } from "react";
import "./App.css";
import { graniteEvent } from "@apps-in-toss/web-framework";
import { share } from "@apps-in-toss/web-framework";
import { BottomTabBar } from "./components/BottomTabBar";
import { characters } from "./app/characters";
import type { AppState, DiaryRecord, MoodChoice, ReportMode, Screen, Tab } from "./app/types";
import {
  ARCHIVE_PAGE_SIZE,
  getCharacterFromRecord,
  getPersistedState,
  getTimeOfDay,
  pickFromPool,
  pickWeightedCharacter,
  saveState,
} from "./app/utils";
import { ForestTab } from "./screens/ForestTab";
import { ArchiveTab } from "./screens/ArchiveTab";
import { ArchiveDetailScreen } from "./screens/ArchiveDetailScreen";
import { FriendsScreen } from "./screens/FriendsScreen";

function App() {
  const isBrowserPreview = typeof window !== "undefined" && window.location.hostname === "localhost";
  const [activeTab, setActiveTab] = useState<Tab>("forest");
  const [timeOfDay] = useState(getTimeOfDay);
  const [bootState] = useState(() => {
    const persistedState = getPersistedState();
    const initialScreen: Screen =
      persistedState.todayDone === persistedState.todayDate && persistedState.todayCharacterIdx !== null
        ? "forest"
        : "home";

    return {
      appState: persistedState,
      screen: initialScreen,
    };
  });
  const [screen, setScreen] = useState<Screen>(bootState.screen);
  const [appState, setAppState] = useState<AppState>(bootState.appState);
  const [showCharacter, setShowCharacter] = useState(false);
  const [showBubble, setShowBubble] = useState(false);
  const [showCTA, setShowCTA] = useState(false);
  const [pendingMoodSelection, setPendingMoodSelection] = useState<MoodChoice | null>(null);
  const [answer, setAnswer] = useState("");
  const [error, setError] = useState("");
  const [selectedReportFriend, setSelectedReportFriend] = useState<string | null>(null);
  const [reportMode, setReportMode] = useState<ReportMode>("list");
  const [selectedRecordId, setSelectedRecordId] = useState<string | null>(null);
  const [isEditingRecord, setIsEditingRecord] = useState(false);
  const [isRecordMenuOpen, setIsRecordMenuOpen] = useState(false);
  const [archivePage, setArchivePage] = useState(1);
  const didInitHistoryRef = useRef(false);
  const skipHistoryPushRef = useRef(false);

  const todayChar = appState.todayCharacterIdx !== null ? characters[appState.todayCharacterIdx] : null;
  const isTodayDone = appState.todayDone === appState.todayDate;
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

  const selectedRecord = sortedRecords.find((record) => record.id === selectedRecordId) ?? null;

  const showTabs =
    screen !== "entering" &&
    screen !== "path" &&
    screen !== "writing" &&
    !(activeTab === "forest" && screen === "forest" && !isTodayDone) &&
    screen !== "saved" &&
    screen !== "archive-detail";

  const handleEnterForest = () => {
    if (screen !== "home") return;
    setScreen("entering");
    setTimeout(() => {
      setScreen(isTodayDone ? "forest" : "path");
    }, 1200);
  };

  const handleChooseMood = (mood: MoodChoice) => {
    setPendingMoodSelection(mood);
    if (typeof navigator !== "undefined" && typeof navigator.vibrate === "function") {
      navigator.vibrate(10);
    }

    window.setTimeout(() => {
      const characterIdx = pickWeightedCharacter(mood);
      const nextState: AppState = {
        ...appState,
        todayCharacterIdx: characterIdx,
        todayMood: mood,
        todayQuestion: pickFromPool(characters[characterIdx].promptPool),
        todaySaveMessage: null,
        todayIdleMessage: null,
        todayDraft: "",
      };

      setAppState(nextState);
      saveState(nextState);
      setPendingMoodSelection(null);
      setScreen("forest");
    }, 140);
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
  }, [screen, activeTab, selectedRecordId, reportMode, selectedReportFriend, archivePage]);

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
    const isArchiveDepth = activeTab === "archive" && screen === "archive-detail";
    const isFriendModalOpen = activeTab === "report" && reportMode === "detail";

    if (!isForestFlowDepth && !isArchiveDepth && !isFriendModalOpen) {
      return;
    }

    const unsubscribe = graniteEvent.addEventListener("backEvent", {
      onEvent: () => {
        if (activeTab === "report" && reportMode === "detail") {
          setReportMode("list");
          return;
        }

        if (activeTab === "archive" && screen === "archive-detail") {
          setScreen("forest");
          setSelectedRecordId(null);
          setIsEditingRecord(false);
          setIsRecordMenuOpen(false);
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
  }, [activeTab, reportMode, screen, isTodayDone]);

  const handleArchiveBack = () => {
    setScreen("forest");
    setIsEditingRecord(false);
    setIsRecordMenuOpen(false);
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

  const handleOpenFriend = (name: string) => {
    if (typeof navigator !== "undefined" && typeof navigator.vibrate === "function") {
      navigator.vibrate(10);
    }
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
          answer={answer}
          error={error}
          showCharacter={showCharacter}
          showBubble={showBubble}
          showCTA={showCTA}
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
          answer={answer}
          error={error}
          onBack={handleArchiveBack}
          onToggleMenu={() => setIsRecordMenuOpen((current) => !current)}
          onStartEdit={handleStartRecordEdit}
          onDelete={handleDeleteRecord}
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
  );
}

export default App;
