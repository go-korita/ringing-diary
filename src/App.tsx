import { useState, useEffect } from "react";
import "./App.css";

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
  return "고요한 밤이에요";
}

type Screen = "home" | "entering" | "forest";

// 캐릭터 데이터
const characters = [
  { name: "히힝", emotion: "감사", color: "#FFD93D", question: "오늘 뭔가 고마웠던 거 있어?" },
  { name: "뿌잉", emotion: "후회", color: "#C4B0FF", question: "오늘 다시 하고 싶은 순간 있었어?" },
  { name: "흐잉", emotion: "우울", color: "#A0C4FF", question: "오늘 뭐가 제일 무거웠어?" },
  { name: "콰잉", emotion: "분노", color: "#FF6B6B", question: "오늘 뭔 일 있었어? 다 말해봐" },
  { name: "두잉", emotion: "의지", color: "#7ED957", question: "오늘 해내고 싶은 거 있어?" },
];

// 오늘의 캐릭터 결정 (하루 동안 유지)
function getTodayCharacter() {
  const today = new Date().toDateString();
  const savedDate = localStorage.getItem("todayDate");
  const savedIdx = localStorage.getItem("todayCharacterIdx");

  if (savedDate === today && savedIdx !== null) {
    return characters[Number(savedIdx)];
  }

  const idx = Math.floor(Math.random() * characters.length);
  localStorage.setItem("todayCharacterIdx", String(idx));
  localStorage.setItem("todayDate", today);
  return characters[idx];
}

function App() {
  const [screen, setScreen] = useState<Screen>("home");
  const [timeOfDay] = useState(getTimeOfDay);
  const [todayChar] = useState(getTodayCharacter);
  const [showBubble, setShowBubble] = useState(false);

  // 숲 진입 연출
  const handleEnterForest = () => {
    setScreen("entering");
    setTimeout(() => {
      setScreen("forest");
    }, 1200);
  };

  // 캐릭터 등장 후 말풍선 표시
  useEffect(() => {
    if (screen === "forest") {
      const timer = setTimeout(() => setShowBubble(true), 800);
      return () => clearTimeout(timer);
    }
  }, [screen]);

  // 홈 화면 - 숲 입구
  if (screen === "home" || screen === "entering") {
    return (
      <div className={`home-screen ${timeOfDay} ${screen === "entering" ? "entering" : ""}`}>
        {/* 장식 요소들 */}
        <div className="trees">
          <div className="tree tree-left">🌲</div>
          <div className="tree tree-right">🌳</div>
        </div>

        {/* 인사말 */}
        <p className="greeting">{getGreeting(timeOfDay)}</p>

        {/* 숲 입구 문 */}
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

        {/* 안내 텍스트 */}
        <p className="enter-text">
          {screen === "entering" ? "숲으로 들어가는 중..." : "숲으로 들어가기"}
        </p>

        {/* 하단 풀밭 */}
        <div className="grass" />
      </div>
    );
  }

  // 숲속 화면 - 오늘의 친구
  return (
    <div className={`forest-screen ${timeOfDay}`}>
      <p className="forest-label">오늘의 친구</p>

      {/* 캐릭터 (임시 원형) */}
      <div className="character-area">
        <div
          className="character-circle bounce-in"
          style={{ backgroundColor: todayChar.color }}
        >
          <span className="character-face">◕‿◕</span>
        </div>
        <p className="character-name">{todayChar.name}</p>
        <p className="character-emotion">{todayChar.emotion}</p>
      </div>

      {/* 말풍선 */}
      {showBubble && (
        <div className="speech-bubble bubble-pop">
          <p>{todayChar.question}</p>
        </div>
      )}
    </div>
  );
}

export default App;
