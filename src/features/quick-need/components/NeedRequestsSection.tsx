import { useState } from 'react';
import { CheckCircle2, Clock, HandHeart, NotebookPen } from 'lucide-react';
import { Badge, Button, Card } from '@/components/ui';
import { QUICK_NEED_CARDS } from '../data/quickNeed.data';
import type { NeedRequest } from '../types/quickNeed.types';
import { QuickNeedIllustration } from './QuickNeedIllustration';

export interface NeedRequestsSectionProps {
  requests: NeedRequest[];
  onSupport: (id: string, result: string) => void;
  onOpenAbc: (request: NeedRequest) => void;
}

function RequestRow({
  request,
  onSupport,
  onOpenAbc,
}: { request: NeedRequest } & Omit<NeedRequestsSectionProps, 'requests'>) {
  const [result, setResult] = useState(request.result ?? '');
  const card = QUICK_NEED_CARDS.find((item) => item.id === request.cardId);

  return (
    <article
      className={`need-request-item ${request.supportedAt ? 'need-request-item--done' : ''}`}
      style={card ? { borderLeftColor: card.accentColor } : undefined}
    >
      <div className="need-request-item__head">
        <div className="need-request-item__card-tag">
          <span
            className="need-request-item__icon-wrap"
            style={{ background: card?.softBg ?? '#f1f5f9' }}
          >
            <QuickNeedIllustration cardId={request.cardId} size={30} />
          </span>
          <div>
            <strong
              className="need-request-item__title"
              style={{ color: card?.accentColor ?? 'var(--text-primary)' }}
            >
              {card?.label}
            </strong>
            <div className="need-request-item__context">{request.context}</div>
          </div>
        </div>

        <time dateTime={request.createdAt} className="activity-log-item__time">
          <Clock size={12} aria-hidden="true" />
          {new Date(request.createdAt).toLocaleString('vi-VN')}
        </time>
      </div>

      {request.supportedAt ? (
        <div className="need-request-item__done-box">
          <div className="need-request-item__done-meta">
            <CheckCircle2 size={14} aria-hidden="true" />
            <span>Đã hỗ trợ lúc {new Date(request.supportedAt).toLocaleString('vi-VN')}</span>
          </div>
          {request.result ? <p className="need-request-item__result">{request.result}</p> : null}
          <div className="need-request-item__actions">
            <Button variant="secondary" onClick={() => onOpenAbc(request)}>
              <NotebookPen size={14} aria-hidden="true" />
              Mở nhật ký ABC
            </Button>
          </div>
        </div>
      ) : (
        <div className="need-request-item__form">
          <label className="activity-log-field">
            <span className="activity-log-field__label">Kết quả hỗ trợ</span>
            <textarea
              rows={2}
              className="activity-note-input"
              value={result}
              onChange={(event) => setResult(event.target.value)}
              placeholder="Ghi ngắn điều đã giúp con ổn định (tùy chọn)"
            />
          </label>
          <div className="need-request-item__actions">
            <Button onClick={() => onSupport(request.id, result.trim())}>
              <CheckCircle2 size={15} aria-hidden="true" />
              Đã hỗ trợ con
            </Button>
            <Button variant="secondary" onClick={() => onOpenAbc(request)}>
              <NotebookPen size={15} aria-hidden="true" />
              Mở nhật ký ABC
            </Button>
          </div>
        </div>
      )}
    </article>
  );
}

/**
 * Displays quick-need requests sent from Child Mode on Parent Mode home.
 * Renders nothing when there are no requests so the parent home stays clutter-free.
 */
export function NeedRequestsSection({ requests, onSupport, onOpenAbc }: NeedRequestsSectionProps) {
  if (requests.length === 0) {
    return null;
  }

  const pending = requests.filter((request) => !request.supportedAt);
  const supported = requests.filter((request) => request.supportedAt);

  return (
    <section aria-label="Con vừa cần hỗ trợ">
      <Card
        className={`need-requests-card ${pending.length > 0 ? 'need-requests-card--active' : ''}`}
      >
        <div className="progress-card-head">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem', flexWrap: 'wrap' }}>
            <HandHeart
              size={20}
              color={pending.length > 0 ? '#b45309' : '#059669'}
              aria-hidden="true"
            />
            <h2 style={{ fontSize: '1.05rem', fontWeight: 800 }}>Con vừa cần hỗ trợ</h2>
          </div>
          {pending.length > 0 ? (
            <Badge tone="warning">{pending.length} yêu cầu chờ bố mẹ hỗ trợ</Badge>
          ) : (
            <Badge tone="success">Đã hỗ trợ hết các yêu cầu</Badge>
          )}
        </div>

        {pending.length > 0 ? (
          <div className="need-requests-list">
            {pending.map((request) => (
              <RequestRow
                key={request.id}
                request={request}
                onSupport={onSupport}
                onOpenAbc={onOpenAbc}
              />
            ))}
          </div>
        ) : null}

        {supported.length > 0 ? (
          <details className="need-requests-history" open={pending.length === 0}>
            <summary className="need-requests-history__summary">
              Đã hỗ trợ ({supported.length})
            </summary>
            <div className="need-requests-list" style={{ marginTop: '0.6rem' }}>
              {supported.map((request) => (
                <RequestRow
                  key={request.id}
                  request={request}
                  onSupport={onSupport}
                  onOpenAbc={onOpenAbc}
                />
              ))}
            </div>
          </details>
        ) : null}
      </Card>
    </section>
  );
}
