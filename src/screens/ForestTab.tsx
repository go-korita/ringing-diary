import forestBackground from "../../../assets/background/background-forest-expanded.png";
import doorImage from "../../../assets/img-door.png";
import type { Character, MoodChoice, Screen } from "../app/types";
import { getKoreanDateLabel } from "../app/utils";

type ForestTabProps = {
  screen: Screen;
  timeOfDay: "day" | "evening" | "night";
  isTodayDone: boolean;
  todayChar: Character | null;
  todayDate: string;
  selectedMood: MoodChoice | null | undefined;
  todayQuestion: string;
  todaySaveMessage: string;
  todayIdleMessage: string;
  answer: string;
  error: string;
  showCharacter: boolean;
  showBubble: boolean;
  showCTA: boolean;
  onEnterForest: () => void;
  onChooseMood: (mood: MoodChoice) => void;
  onGoWriting: () => void;
  onBackToHome: () => void;
  onBackFromForest: () => void;
  onCloseWriting: () => void;
  onOpenArchive: () => void;
  onSave: () => void;
  onDraftChange: (value: string) => void;
};

export function ForestTab({
  screen,
  timeOfDay,
  isTodayDone,
  todayChar,
  todayDate,
  selectedMood,
  todayQuestion,
  todaySaveMessage,
  todayIdleMessage,
  answer,
  error,
  showCharacter,
  showBubble,
  showCTA,
  onEnterForest,
  onChooseMood,
  onGoWriting,
  onBackToHome,
  onCloseWriting,
  onOpenArchive,
  onSave,
  onDraftChange,
}: ForestTabProps) {
  const forestBackdropStyle = { ["--screen-bg" as "--screen-bg"]: `url(${forestBackground})` };
  const todayDateLabel = getKoreanDateLabel(todayDate);

  if (screen === "home" || screen === "entering") {
    return (
      <div
        className={`home-screen with-tabbar image-backed ${timeOfDay} ${screen === "entering" ? "entering" : ""}`}
        style={forestBackdropStyle}
      >
        {!isTodayDone && todayChar !== null ? (
          <>
            <div className="tab-header home-copy">
              <p className="tab-header-title">{todayDateLabel}</p>
              <p className="tab-header-subtitle">오늘의 마음을 들려주세요</p>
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
            <button className="primary-button home-enter-button" onClick={onGoWriting} type="button">
              오늘의 마음 들려주기
            </button>
          </>
        ) : (
          <>
            <div className="tab-header home-copy">
              <p className="tab-header-title">{todayDateLabel}</p>
              <p className="tab-header-subtitle">오늘의 마음을 기록해 보세요</p>
            </div>

            <div
              className={`forest-door ${screen === "entering" ? "door-opening" : ""}`}
              onClick={screen === "home" ? onEnterForest : undefined}
            >
              <img className="door-image" src={doorImage} alt="숲 속 마을 문" />
            </div>
            <button className="primary-button home-enter-button" onClick={screen === "home" ? onEnterForest : undefined} type="button">
              친구 만나러 가기
            </button>

            {isTodayDone ? (
              <>
                <p className="today-done">오늘은 이미 기록했어요. 내일의 친구가 기다릴 거예요.</p>
                <button className="outline-button" onClick={onOpenArchive} type="button">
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
        {isTodayDone ? (
          <div className="tab-header forest-scene-copy">
            <p className="tab-header-title">{todayDateLabel}</p>
            <p className="tab-header-subtitle">오늘의 마음이 조용히 남아 있어요</p>
          </div>
        ) : null}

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
            <button className="primary-button" onClick={onGoWriting} type="button">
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
          <button className="primary-button writing-save" onClick={onSave} type="button">
            저장하기
          </button>
        </div>
      </div>
    );
  }

  if (screen === "saved" && todayChar !== null) {
    return (
      <div className={`saved-screen saved-scene image-backed ${timeOfDay}`} style={forestBackdropStyle}>
        <div className="scene-bubble saved-bubble bubble-pop">
          <p className="scene-bubble-name">
            <span className="scene-bubble-label">오늘의 친구</span>
            <span className={`scene-bubble-character is-${todayChar.id}`}>{todayChar.name}</span>
          </p>
          <p className="scene-bubble-text">{todaySaveMessage}</p>
        </div>
        <div className="saved-character-area">
          <img className="forest-character bounce-in" src={todayChar.image} alt={todayChar.name} />
        </div>
        <div className="scene-cta saved-cta">
          <button className="primary-button" onClick={onOpenArchive} type="button">
            보관함 보기
          </button>
          <button className="outline-button" onClick={onBackToHome} type="button">
            나가기
          </button>
        </div>
      </div>
    );
  }

  return null;
}
