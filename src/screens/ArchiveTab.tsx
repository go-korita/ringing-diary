import type { DiaryRecord } from "../app/types";
import { getArchiveNoteVariant } from "../app/utils";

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
  const groupedPagedRecords = pagedRecords.reduce<Array<{ monthLabel: string; record: DiaryRecord }>>((acc, record) => {
    const monthLabel = getMonthLabel(record.date);
    const prev = acc[acc.length - 1];

    if (!prev || prev.monthLabel !== monthLabel) {
      acc.push({ monthLabel, record });
      return acc;
    }

    acc.push({ monthLabel: "", record });
    return acc;
  }, []);

  return (
    <div className="archive-screen with-tabbar">
      <div className="archive-header tab-header">
        <div>
          <p className="tab-header-title">기록</p>
          <p className="tab-header-subtitle">지금까지 숲에 남기고 온 마음이에요</p>
        </div>
      </div>

      {records.length === 0 ? (
        <p className="empty-text">아직 기록이 없어요.</p>
      ) : (
        <ul className="archive-list">
          {groupedPagedRecords.map(({ monthLabel, record }) => (
            <li className="archive-list-row" key={record.id}>
              {monthLabel ? <p className="archive-month-label">{monthLabel}</p> : null}
              <div className={`archive-item archive-card ${getArchiveNoteVariant(record.date)}`}>
                <button className="archive-note-button" onClick={() => onOpenRecordDetail(record.id)} type="button">
                  <p className="archive-date">{record.date}</p>
                  <div className="archive-note-copy">
                    <p className="archive-question-preview">{record.question}</p>
                    <p className="archive-answer note-text archive-preview-text">{record.answer}</p>
                  </div>
                </button>
              </div>
            </li>
          ))}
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

function getMonthLabel(date: string) {
  const [year, month] = date.split("-");
  return `${year}년 ${Number(month)}월`;
}
