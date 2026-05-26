import { useEffect, useState } from "react";
import { generateHapticFeedback } from "@apps-in-toss/web-framework";
import forestBackground from "../../../assets/background/background-forest-expanded.png";
import doorImage from "../../../assets/img-door3x.png";
import { SpriteCharacter } from "../components/SpriteCharacter";
import { TabHeader } from "../components/TabHeader";
import type { Character, MoodChoice, Screen } from "../app/types";
import { getKoreanDateLabel } from "../app/utils";

type ForestTabProps = {
  screen: Screen;
  timeOfDay: "day" | "evening" | "night";
  isTodayDone: boolean;
  todayChar: Character | null;
  todayDate: string;
  tutorialStep: number;
  selectedMood: MoodChoice | null | undefined;
  todayQuestion: string;
  todaySaveMessage: string;
  todayIdleMessage: string;
  hasMetTodayChar: boolean;
  todayIntroSeen: boolean;
  answer: string;
  error: string;
  showCharacter: boolean;
  showBubble: boolean;
  showCTA: boolean;
  onNextTutorial: () => void;
  onSkipTutorial: () => void;
  onFinishTutorial: () => void;
  onEnterForest: () => void;
  onChooseMood: (mood: MoodChoice) => void;
  onGoWriting: () => void;
  onBackToHome: () => void;
  onBackFromForest: () => void;
  onCloseWriting: () => void;
  onOpenArchive: () => void;
  onOpenTodayRecord: () => void;
  onFinishTodayIntro: () => void;
  onSave: () => void;
  onDraftChange: (value: string) => void;
};

export function ForestTab({
  screen,
  timeOfDay,
  isTodayDone,
  todayChar,
  todayDate,
  tutorialStep,
  selectedMood,
  todayQuestion,
  todaySaveMessage,
  todayIdleMessage,
  hasMetTodayChar,
  todayIntroSeen,
  answer,
  error,
  showCharacter,
  showBubble,
  showCTA,
  onNextTutorial,
  onSkipTutorial,
  onFinishTutorial,
  onEnterForest,
  onChooseMood,
  onGoWriting,
  onBackToHome,
  onCloseWriting,
  onOpenArchive,
  onOpenTodayRecord,
  onFinishTodayIntro,
  onSave,
  onDraftChange,
}: ForestTabProps) {
  const forestBackdropStyle = { ["--screen-bg" as "--screen-bg"]: `url(${forestBackground})` };
  const todayDateLabel = getKoreanDateLabel(todayDate);
  const [isShowingIntro, setIsShowingIntro] = useState(false);
  const [introStep, setIntroStep] = useState<0 | 1>(0);
  const [holdIntroCTA, setHoldIntroCTA] = useState(false);
  const triggerHaptic = () => {
    void generateHapticFeedback({ type: "tickWeak" }).catch(() => {});
  };
  const tutorialSlides = [
    {
      eyebrow: "환영해요",
      title: "오늘의 마음을 남기는 숲",
      body: "하루 한 번, 숲속 친구들에게\n나의 이야기를 털어놓아요.",
    },
    {
      eyebrow: "친구 만나기",
      title: "오늘의 내 마음 상태에\n어울리는 친구가 찾아와요",
      body: "차분한 날도, 들뜬 날도 괜찮아요.\n그날의 결에 맞는 친구가 함께 들어줄 거예요.",
    },
    {
      eyebrow: "다시 꺼내보기",
      title: "매일의 기록이 차곡차곡 쌓여요",
      body: "오늘의 마음을 남기고,\n나중에 다시 펼쳐보며 천천히 돌아봐요.",
    },
  ] as const;
  const forestBubbleText =
    todayChar === null
      ? ""
      : isTodayDone
        ? todayIdleMessage
        : isShowingIntro
          ? todayChar.introMessages[introStep]
          : todayQuestion;

  useEffect(() => {
    if (
      screen !== "forest" ||
      isTodayDone ||
      todayChar === null ||
      hasMetTodayChar ||
      todayIntroSeen
    ) {
      setIsShowingIntro(false);
      setHoldIntroCTA(false);
      return;
    }

    setIsShowingIntro(true);
    setIntroStep(0);
    setHoldIntroCTA(true);

    const stepTimer = window.setTimeout(() => {
      setIntroStep(1);
    }, 1400);

    const questionTimer = window.setTimeout(() => {
      setIsShowingIntro(false);
    }, 3200);

    const finishTimer = window.setTimeout(() => {
      setHoldIntroCTA(false);
      onFinishTodayIntro();
    }, 4100);

    return () => {
      window.clearTimeout(stepTimer);
      window.clearTimeout(questionTimer);
      window.clearTimeout(finishTimer);
    };
  }, [screen, isTodayDone, todayChar, hasMetTodayChar, todayIntroSeen, onFinishTodayIntro]);

  if (screen === "tutorial") {
    const slide = tutorialSlides[tutorialStep] ?? tutorialSlides[0];
    const isLast = tutorialStep === tutorialSlides.length - 1;

    return (
      <div className={`forest-screen tutorial-screen image-backed ${timeOfDay}`} style={forestBackdropStyle}>
        <div className="tutorial-card tutorial-card-animated" key={tutorialStep}>
          <p className="tutorial-eyebrow tutorial-fade-up tutorial-step-1">{slide.eyebrow}</p>
          <p className="tutorial-title tutorial-fade-up tutorial-step-2">{slide.title}</p>
          <p className="tutorial-body tutorial-fade-up tutorial-step-3">{slide.body}</p>
          <div className="tutorial-dots" aria-hidden="true">
            {tutorialSlides.map((_, index) => (
              <span
                className={`tutorial-dot tutorial-fade-up tutorial-step-4 ${index === tutorialStep ? "is-active" : ""}`}
                key={index}
              />
            ))}
          </div>
          <div className="tutorial-actions tutorial-fade-up tutorial-step-5">
            <button className="outline-button tutorial-skip" onClick={onSkipTutorial} type="button">
              건너뛰기
            </button>
            <button
              className="primary-button tutorial-next"
              onClick={() => {
                triggerHaptic();
                if (isLast) {
                  onFinishTutorial();
                  return;
                }
                onNextTutorial();
              }}
              type="button"
            >
              {isLast ? "시작하기" : "다음"}
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (screen === "home" || screen === "entering") {
    return (
      <div
        className={`home-screen with-tabbar image-backed ${timeOfDay} ${screen === "entering" ? "entering" : ""}`}
        style={forestBackdropStyle}
      >
        {!isTodayDone && todayChar !== null ? (
          <>
            <TabHeader className="home-copy" title={todayDateLabel} subtitle="오늘의 마음을 들려주세요" />
            <div className="scene-bubble home-guest-bubble">
              <p className="scene-bubble-name">
                <span className="scene-bubble-label">오늘의 친구</span>
                <span className={`scene-bubble-character is-${todayChar.id}`} style={{ color: todayChar.color }}>
                  {todayChar.name}
                </span>
              </p>
              <p className="scene-bubble-text">{todayQuestion}</p>
            </div>
            <div className="home-guest-wrap">
              <SpriteCharacter
                className={`forest-character bounce-in is-${todayChar.id}`}
                sprite={todayChar.sprite}
                frameRatio={todayChar.frameRatio}
                alt={todayChar.name}
              />
            </div>
            <button
              className="primary-button home-enter-button forest-story-button"
              onClick={() => {
                triggerHaptic();
                onGoWriting();
              }}
              type="button"
            >
              오늘의 마음 들려주기
            </button>
          </>
        ) : (
          <>
            <TabHeader className="home-copy" title={todayDateLabel} subtitle="오늘의 마음을 기록해 보세요" />

            <div
              className={`forest-door ${screen === "entering" ? "door-opening" : ""} ${screen === "home" ? "home-door-appear" : ""}`}
              onClick={screen === "home" ? onEnterForest : undefined}
            >
              <img className="door-image" src={doorImage} alt="숲 속 마을 문" />
            </div>
            <button
              className={`primary-button home-enter-button ${screen === "home" ? "home-cta-appear" : ""}`}
              onClick={
                screen === "home"
                  ? () => {
                      triggerHaptic();
                      onEnterForest();
                    }
                  : undefined
              }
              type="button"
            >
              친구 만나러 가기
            </button>

            {isTodayDone ? (
              <>
                <p className="today-done">오늘은 이미 기록했어요. 내일의 친구가 기다릴 거예요.</p>
                <button
                  className="outline-button"
                  onClick={() => {
                    triggerHaptic();
                    onOpenArchive();
                  }}
                  type="button"
                >
                  보관함 보기
                </button>
              </>
            ) : null}
          </>
        )}
      </div>
    );
  }

  if (screen === "path") {
    return (
      <div className={`forest-screen with-tabbar image-backed ${timeOfDay}`} style={forestBackdropStyle}>
        <div className="path-screen">
          <div className="mood-card">
            <p className="path-kicker">오늘 마음은 어떤 상태예요?</p>
            <div className="mood-scale-wrap">
              <span className="mood-scale-label">가라앉았어</span>
              <div className="mood-scale" role="group" aria-label="오늘 마음 상태 선택">
                {[1, 2, 3, 4, 5].map((value) => (
                  <button
                    key={value}
                    className={`mood-dot-button ${selectedMood === value ? "is-selected" : ""}`}
                    onClick={() => onChooseMood(value as MoodChoice)}
                    type="button"
                    aria-label={`마음 상태 ${value}단계`}
                    aria-pressed={selectedMood === value}
                  >
                    <span className="mood-dot" />
                  </button>
                ))}
              </div>
              <span className="mood-scale-label is-right">들떴어</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (screen === "forest" && todayChar !== null) {
    return (
      <div className={`forest-screen forest-scene with-tabbar image-backed ${timeOfDay}`} style={forestBackdropStyle}>
        <TabHeader
          className="forest-scene-copy"
          title={todayDateLabel}
          subtitle={isTodayDone ? "오늘의 마음이 조용히 남아 있어요" : "오늘의 마음을 들려주세요"}
        />

        {showBubble ? (
          <div className="scene-bubble bubble-pop">
            <p className="scene-bubble-name">
              <span className="scene-bubble-label">오늘의 친구</span>
              <span className={`scene-bubble-character is-${todayChar.id}`} style={{ color: todayChar.color }}>
                {todayChar.name}
              </span>
            </p>
            <p className="scene-bubble-text bubble-swap" key={forestBubbleText}>
              {forestBubbleText}
            </p>
          </div>
        ) : <div className="scene-bubble-placeholder" />}

        <div className="forest-character-area">
          {showCharacter ? (
            <SpriteCharacter
              className={`forest-character bounce-in is-${todayChar.id}`}
              sprite={todayChar.sprite}
              frameRatio={todayChar.frameRatio}
              alt={todayChar.name}
            />
          ) : (
            <div className="forest-character-placeholder" />
          )}
        </div>

        {isTodayDone && showCTA ? (
          <div className="scene-cta cta-fade-in">
            <button
              className="primary-button home-enter-button forest-story-button"
              onClick={() => {
                triggerHaptic();
                onOpenTodayRecord();
              }}
              type="button"
            >
              오늘의 기록 보기
            </button>
          </div>
        ) : null}

        {!isTodayDone && showCTA && !isShowingIntro && !holdIntroCTA ? (
          <div className="scene-cta cta-fade-in">
            <button
              className="primary-button home-enter-button forest-story-button"
              onClick={() => {
                triggerHaptic();
                onGoWriting();
              }}
              type="button"
            >
              오늘의 마음 들려주기
            </button>
          </div>
        ) : null}
      </div>
    );
  }

  if (screen === "writing" && todayChar !== null) {
    const hasAnswer = answer.trim().length > 0;

    return (
      <div className={`writing-screen writing-scene image-backed ${timeOfDay}`} style={forestBackdropStyle}>
        <div className="writing-header">
          <button className="writing-close" onClick={onCloseWriting} type="button" aria-label="닫기">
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
            onChange={(event) => onDraftChange(event.target.value)}
            rows={2}
            placeholder="짧게 한두 줄이면 충분해요."
          />
        </div>
        {error ? <p className="error-text floating">{error}</p> : null}
        <div className={`writing-save-wrap ${hasAnswer ? "is-visible" : ""}`}>
          <button
            className="primary-button writing-save"
            onClick={() => {
              triggerHaptic();
              onSave();
            }}
            type="button"
          >
            저장하기
          </button>
        </div>
      </div>
    );
  }

  if (screen === "saved" && todayChar !== null) {
    return (
      <div className={`saved-screen saved-scene image-backed ${timeOfDay}`} style={forestBackdropStyle}>
        {showBubble ? (
          <div className="scene-bubble saved-bubble bubble-pop">
            <p className="scene-bubble-name">
              <span className="scene-bubble-label">오늘의 친구</span>
              <span className={`scene-bubble-character is-${todayChar.id}`} style={{ color: todayChar.color }}>
                {todayChar.name}
              </span>
            </p>
            <p className="scene-bubble-text">{todaySaveMessage}</p>
          </div>
        ) : <div className="scene-bubble-placeholder" />}
        <div className="saved-character-area">
          {showCharacter ? (
            <SpriteCharacter
              className={`forest-character bounce-in is-${todayChar.id}`}
              sprite={todayChar.sprite}
              frameRatio={todayChar.frameRatio}
              alt={todayChar.name}
            />
          ) : (
            <div className="forest-character-placeholder" />
          )}
        </div>
        {showCTA ? (
          <div className="scene-cta saved-cta cta-fade-in">
            <button
              className="primary-button"
              onClick={() => {
                triggerHaptic();
                onOpenArchive();
              }}
              type="button"
            >
              기록 보러 가기
            </button>
            <button className="outline-button" onClick={onBackToHome} type="button">
              나가기
            </button>
          </div>
        ) : null}
      </div>
    );
  }

  return null;
}
