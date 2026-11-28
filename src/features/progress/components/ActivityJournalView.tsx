import { useState, type ReactNode } from 'react';
import { ArrowLeft, ArrowRight, ClipboardList } from 'lucide-react';
import type { ActivitySessionLog } from '@/features/activities';
import { Button, Card } from '@/components/ui';
import type { LogFilterValue } from '../services/logFormatting';
import { ActivityLogFilterBar, ActivityLogList } from './ActivityLogList';

export interface ActivityJournalViewProps {
  activityLogs: ActivitySessionLog[];
  extraJournalSection?: ReactNode;
  onBackToProgress: () => void;
}

const PAGE_SIZE = 6;

export function ActivityJournalView({
  activityLogs,
  extraJournalSection,
  onBackToProgress,
}: ActivityJournalViewProps) {
  const [filter, setFilter] = useState<LogFilterValue>('all');
  const [page, setPage] = useState(1);

  const sortedLogs = [...activityLogs].sort((a, b) => b.completedAt.localeCompare(a.completedAt));
  const filteredLogs =
    filter === 'all' ? sortedLogs : sortedLogs.filter((log) => log.supportLevel === filter);
  const totalPages = Math.max(1, Math.ceil(filteredLogs.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const visibleLogs = filteredLogs.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const handleChangeFilter = (nextFilter: LogFilterValue) => {
    setFilter(nextFilter);
    setPage(1);
  };

  return (
    <section aria-label="Trang Nhật ký thực hành tại nhà" className="activity-journal-page">
      <div className="activity-session__topbar">
        <Button variant="secondary" onClick={onBackToProgress}>
          <ArrowLeft size={16} aria-hidden="true" />
          Quay lại Tiến bộ
        </Button>
      </div>

      <Card>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '0.65rem',
          }}
        >
          <h2
            style={{
              fontSize: '1.15rem',
              fontWeight: 800,
              display: 'flex',
              alignItems: 'center',
              gap: '0.45rem',
            }}
          >
            <ClipboardList size={20} color="#0284c7" aria-hidden="true" />
            Nhật ký thực hành tại nhà ({sortedLogs.length} buổi)
          </h2>

          <ActivityLogFilterBar
            logs={sortedLogs}
            activeFilter={filter}
            onChangeFilter={handleChangeFilter}
          />
        </div>

        <ActivityLogList
          logs={visibleLogs}
          emptyMessage={
            sortedLogs.length === 0
              ? 'Chưa có buổi thực hành nào được lưu. Hãy chọn một bài ở mục Kỹ năng để bắt đầu cùng con.'
              : 'Không có buổi nào thuộc mức hỗ trợ đang chọn.'
          }
        />

        {totalPages > 1 ? (
          <div className="activity-journal-pagination">
            <Button
              variant="secondary"
              disabled={safePage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
            >
              <ArrowLeft size={15} aria-hidden="true" />
              Trang trước
            </Button>
            <span style={{ fontSize: '0.84rem', fontWeight: 700, color: 'var(--text-secondary)' }}>
              Trang {safePage} / {totalPages}
            </span>
            <Button
              variant="secondary"
              disabled={safePage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            >
              Trang sau
              <ArrowRight size={15} aria-hidden="true" />
            </Button>
          </div>
        ) : null}
      </Card>

      {extraJournalSection}
    </section>
  );
}
