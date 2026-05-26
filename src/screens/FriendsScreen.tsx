import forestBackground from "../../../assets/background/background-forest-expanded.png";
import { TOTAL_FRIEND_COUNT, characters } from "../app/characters";
import { SpriteCharacter } from "../components/SpriteCharacter";
import { TabHeader } from "../components/TabHeader";
import type { Character, ReportMode } from "../app/types";

type FriendsScreenProps = {
  metFriendNames: Set<string>;
  reportMode: ReportMode;
  reportFriend: Character | null;
  onOpenFriend: (name: string) => void;
  onCloseModal: () => void;
};

const friendStageSlots = [
  { id: "lucky", left: "3%", top: "calc(49% + 6px)", size: "medium" },
  { id: "gomam", right: "calc(11% + 6px)", top: "38%", size: "medium" },
  { id: "moru", left: "calc(11% + 4px)", top: "37%", size: "small" },
  { id: "hari", left: "36%", top: "calc(69% - 28px)", size: "tall" },
  { id: "dune", right: "1%", top: "calc(42% + 56px)", size: "small" },
] as const;

export function FriendsScreen({
  metFriendNames,
  reportMode,
  reportFriend,
  onOpenFriend,
  onCloseModal,
}: FriendsScreenProps) {
  return (
    <>
      <div
        className="report-screen friend-stage-screen with-tabbar image-backed"
        style={{ ["--screen-bg" as "--screen-bg"]: `url(${forestBackground})` }}
      >
        <TabHeader className="report-hero" title="친구들" subtitle="지금까지 내 이야기를 들어준 친구들이에요" />

        <section className="friend-stage">
          {friendStageSlots.slice(0, TOTAL_FRIEND_COUNT).map((slot) => {
            const friend = characters.find((character) => character.id === slot.id);

            if (!friend) return null;

            return metFriendNames.has(friend.name) ? (
              <div
                className={`friend-stage-slot is-filled is-${slot.size} is-${friend.id}`}
                key={friend.id}
                style={getSlotStyle(slot)}
              >
                <button
                  className={`friend-stage-friend is-${friend.id}`}
                  onClick={() => onOpenFriend(friend.name)}
                  type="button"
                >
                  <SpriteCharacter
                    className="friend-stage-image"
                    sprite={friend.sprite}
                    frameRatio={friend.frameRatio}
                    alt={friend.name}
                  />
                </button>
              </div>
            ) : (
              <div
                className={`friend-stage-slot is-empty is-${slot.size}`}
                key={slot.id}
                style={getSlotStyle(slot)}
                aria-hidden="true"
              />
            );
          })}
        </section>
      </div>
      {reportMode === "detail" && reportFriend ? (
        <div
          className="friend-modal-dim"
          onClick={onCloseModal}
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
              <SpriteCharacter
                className={`friend-profile-image large roll-in delay-1 is-${reportFriend.id}`}
                sprite={reportFriend.sprite}
                frameRatio={reportFriend.frameRatio}
                alt={reportFriend.name}
              />
              <p className={`friend-profile-name roll-in delay-2 is-${reportFriend.id}`}>{reportFriend.name}</p>
              <p className="friend-profile-emotion roll-in delay-3">{reportFriend.emotion}</p>
              <div className="friend-keywords centered roll-in delay-4">
                {reportFriend.keywords.map((keyword) => (
                  <span className="friend-keyword-chip" key={keyword}>
                    #{keyword}
                  </span>
                ))}
              </div>
            </div>
            <div className="friend-profile-copy">
              <p className="friend-profile-text roll-in delay-5">{reportFriend.profile}</p>
              <p className="friend-profile-text roll-in delay-6">{reportFriend.personality}</p>
              <div className="friend-fact-list roll-in delay-7">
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
    </>
  );
}

function getSlotStyle(
  slot: { left?: string; right?: string; top: string },
): { left?: string; right?: string; top: string } {
  return {
    left: slot.left,
    right: slot.right,
    top: slot.top,
  };
}
