import forestBackground from "../../../assets/background/background-forest-expanded.png";
import { TabHeader } from "../components/TabHeader";
import type { DiaryRecord } from "../app/types";
import { getCharacterFromRecord } from "../app/utils";

type ArchiveTabProps = {
  records: DiaryRecord[];
  pagedRecords: DiaryRecord[];
  archivePage: number;
  totalArchivePages: number;
  archivePageSize: number;
  onOpenRecordDetail: (recordId: string) => void;
  onPrevPage: () => void;
  onNextPage: () => void;
};

export function ArchiveTab({
  records,
  pagedRecords,
  archivePage,
  totalArchivePages,
  archivePageSize,
  onOpenRecordDetail,
  onPrevPage,
  onNextPage,
}: ArchiveTabProps) {
  const forestBackdropStyle = { ["--screen-bg" as "--screen-bg"]: `url(${forestBackground})` };

  return (
    <div className="archive-screen with-tabbar image-backed" style={forestBackdropStyle}>
      <TabHeader className="archive-header" title="기록" subtitle="지금까지 숲에 남기고 온 마음이에요" />

      {records.length === 0 ? (
        <p className="empty-text">아직 기록이 없어요.</p>
      ) : (
        <ul className="archive-list">
          {pagedRecords.map((record) => {
            const character = getCharacterFromRecord(record);

            return (
              <li className="archive-list-row" key={record.id}>
                <div className="archive-item archive-card">
                  <button className="archive-note-button" onClick={() => onOpenRecordDetail(record.id)} type="button">
                    <div className="archive-note-copy">
                      <p className="archive-date">{getArchiveDateLabel(record.date)}</p>
                      <p className="archive-answer note-text archive-preview-text">{record.answer}</p>
                    </div>
                    {character ? (
                      <div className="archive-thumb-wrap" aria-hidden="true">
                        <img className="archive-thumb-image" src={character.image} alt="" />
                      </div>
                    ) : null}
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {records.length > archivePageSize ? (
        <div className="archive-pagination">
          <button
            className="outline-button archive-page-button"
            disabled={archivePage === 1}
            onClick={onPrevPage}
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
            onClick={onNextPage}
            type="button"
          >
            다음
          </button>
        </div>
      ) : null}
    </div>
  );
}

function getArchiveDateLabel(date: string) {
  const [year, month, day] = date.split("-");
  const weekdays = ["일", "월", "화", "수", "목", "금", "토"];
  const weekday = weekdays[new Date(`${date}T00:00:00`).getDay()];
  return `${year}-${Number(month)}-${Number(day)} ${weekday}`;
}
