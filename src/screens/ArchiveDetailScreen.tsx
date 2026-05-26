import forestBackground from "../../../assets/background/background-forest-expanded.png";
import { ConfirmDialog } from "@toss/tds-mobile";
import { characters } from "../app/characters";
import type { DiaryRecord } from "../app/types";
import { getCharacterById, getKoreanDateLabel } from "../app/utils";

type ArchiveDetailScreenProps = {
  isBrowserPreview: boolean;
  selectedRecord: DiaryRecord;
  isEditingRecord: boolean;
  isRecordMenuOpen: boolean;
  isDeleteDialogOpen: boolean;
  answer: string;
  error: string;
  onBack: () => void;
  onToggleMenu: () => void;
  onStartEdit: () => void;
  onRequestDelete: () => void;
  onCloseDeleteDialog: () => void;
  onConfirmDelete: () => void;
  onCancelEdit: () => void;
  onSaveEdit: () => void;
  onShare: () => void;
  onChangeAnswer: (value: string) => void;
};

export function ArchiveDetailScreen({
  isBrowserPreview,
  selectedRecord,
  isEditingRecord,
  isRecordMenuOpen,
  isDeleteDialogOpen,
  answer,
  error,
  onBack,
  onToggleMenu,
  onStartEdit,
  onRequestDelete,
  onCloseDeleteDialog,
  onConfirmDelete,
  onCancelEdit,
  onSaveEdit,
  onShare,
  onChangeAnswer,
}: ArchiveDetailScreenProps) {
  const recordCharacter = getCharacterById(selectedRecord.characterId) ?? characters[0];
  const draftValue = isEditingRecord ? answer : selectedRecord.answer;
  const forestBackdropStyle = { ["--screen-bg" as "--screen-bg"]: `url(${forestBackground})` };

  return (
    <div className="archive-screen report-detail-screen with-tabbar image-backed" style={forestBackdropStyle}>
      <div className="record-detail-floating-actions">
        {isBrowserPreview ? (
          <button
            className="report-detail-back"
            onClick={onBack}
            type="button"
            aria-label="뒤로가기"
          >
            ←
          </button>
        ) : null}
        {isEditingRecord ? (
          <div className="record-edit-actions floating">
            <button
              className="record-header-button"
              onClick={onCancelEdit}
              type="button"
            >
              취소
            </button>
          </div>
        ) : (
          <div className="record-menu-wrap floating">
            <button
              className="record-header-button"
              onClick={onToggleMenu}
              type="button"
              aria-label="편집"
            >
              편집
            </button>
            {isRecordMenuOpen ? (
              <div className="record-menu-popover">
                <button
                  className="record-menu-item"
                  onClick={onStartEdit}
                  type="button"
                >
                  수정하기
                </button>
                <button className="record-menu-item is-danger" onClick={onRequestDelete} type="button">
                  삭제하기
                </button>
              </div>
            ) : null}
          </div>
        )}
      </div>

      <section className="record-detail-card">
        <div className="record-detail-top">
          <img className="record-detail-character" src={recordCharacter.image} alt={recordCharacter.name} />
          <div className="record-detail-heading">
            <p className="record-detail-date">{getKoreanDateLabel(selectedRecord.date)}</p>
            <p className="record-detail-friend-line">
              <span className="record-detail-friend-label">만난 친구</span>
              <span className={`record-detail-friend-name is-${recordCharacter.id}`}>{recordCharacter.name}</span>
            </p>
          </div>
        </div>

        <div className="record-detail-inner-card">
          <div className="archive-detail-section">
            <p className="archive-detail-label">친구가 건넨 질문</p>
            <p className="archive-detail-question">{selectedRecord.question}</p>
          </div>

          <div className="archive-detail-section">
            <p className="archive-detail-label">나의 이야기</p>
            {isEditingRecord ? (
              <>
                <textarea
                  className="journal-input archive-edit-input"
                  value={draftValue}
                  onChange={(event) => onChangeAnswer(event.target.value)}
                  rows={5}
                />
                {error ? <p className="error-text">{error}</p> : null}
              </>
            ) : (
              <p className="archive-detail-answer">{selectedRecord.answer}</p>
            )}
          </div>
        </div>
      </section>

      {isEditingRecord ? (
        <button className="primary-button record-share-button is-full" onClick={onSaveEdit} type="button">
          저장하기
        </button>
      ) : (
        <button className="primary-button record-share-button" onClick={onShare} type="button">
          공유하기
        </button>
      )}

      <ConfirmDialog
        open={isDeleteDialogOpen}
        title="이 기록을 삭제할까요?"
        description="삭제하면 다시 되돌릴 수 없어요."
        onClose={onCloseDeleteDialog}
        cancelButton={
          <ConfirmDialog.CancelButton onClick={onCloseDeleteDialog}>
            취소
          </ConfirmDialog.CancelButton>
        }
        confirmButton={
          <ConfirmDialog.ConfirmButton onClick={onConfirmDelete}>
            삭제하기
          </ConfirmDialog.ConfirmButton>
        }
      />
    </div>
  );
}
