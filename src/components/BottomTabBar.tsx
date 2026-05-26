import { useEffect, useRef, useState } from "react";
import { generateHapticFeedback } from "@apps-in-toss/web-framework";
import treeIcon from "../../../assets/icon-tree.png";
import rabbitIcon from "../../../assets/icon-rabbit.png";
import bookIcon from "../../../assets/icon-book.png?v=2";
import tabButtonBg from "../../../assets/background/tab-button.png";
import type { Tab } from "../app/types";

type BottomTabBarProps = {
  activeTab: Tab;
  onSelect: (tab: Tab) => void;
  visible: boolean;
};

export function BottomTabBar({ activeTab, onSelect, visible }: BottomTabBarProps) {
  const [pressedTab, setPressedTab] = useState<Tab | null>(null);
  const timeoutRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timeoutRef.current !== null) {
        window.clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  if (!visible) return null;

  const triggerHaptic = () => {
    void generateHapticFeedback({ type: "tickWeak" }).catch(() => {});
  };

  const handleSelect = (tab: Tab) => {
    triggerHaptic();
    setPressedTab(tab);
    if (timeoutRef.current !== null) {
      window.clearTimeout(timeoutRef.current);
    }
    timeoutRef.current = window.setTimeout(() => {
      setPressedTab(null);
    }, 220);
    onSelect(tab);
  };

  return (
    <nav className="bottom-tabbar" aria-label="메인 탭">
      <button
        className={`tab-item ${activeTab === "forest" ? "is-active" : ""} ${pressedTab === "forest" ? "is-pressed" : ""}`}
        onClick={() => handleSelect("forest")}
        type="button"
        style={{ ["--tab-button-bg" as "--tab-button-bg"]: `url(${tabButtonBg})` }}
      >
        <img className="tab-icon-image" src={treeIcon} alt="" aria-hidden="true" />
        <span>숲</span>
      </button>
      <button
        className={`tab-item ${activeTab === "report" ? "is-active" : ""} ${pressedTab === "report" ? "is-pressed" : ""}`}
        onClick={() => handleSelect("report")}
        type="button"
        style={{ ["--tab-button-bg" as "--tab-button-bg"]: `url(${tabButtonBg})` }}
      >
        <img className="tab-icon-image" src={rabbitIcon} alt="" aria-hidden="true" />
        <span>친구들</span>
      </button>
      <button
        className={`tab-item ${activeTab === "archive" ? "is-active" : ""} ${pressedTab === "archive" ? "is-pressed" : ""}`}
        onClick={() => handleSelect("archive")}
        type="button"
        style={{ ["--tab-button-bg" as "--tab-button-bg"]: `url(${tabButtonBg})` }}
      >
        <img className="tab-icon-image" src={bookIcon} alt="" aria-hidden="true" />
        <span>기록</span>
      </button>
    </nav>
  );
}
