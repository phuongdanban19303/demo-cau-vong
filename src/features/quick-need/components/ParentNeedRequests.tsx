import { useState } from 'react';
import { Button, Card } from '@/components/ui';
import { QUICK_NEED_CARDS } from '../data/quickNeed.data';
import type { NeedRequest } from '../types/quickNeed.types';

interface Props {
  requests: NeedRequest[];
  onSupport: (id: string, result: string) => void;
  onOpenAbc: (request: NeedRequest) => void;
}

function RequestRow({
  request,
  onSupport,
  onOpenAbc,
}: { request: NeedRequest } & Omit<Props, 'requests'>) {
  const [result, setResult] = useState(request.result ?? '');
  const card = QUICK_NEED_CARDS.find((item) => item.id === request.cardId);
  return (
    <article
      style={{
        borderTop: '1px solid var(--border-default)',
        paddingTop: '0.8rem',
        display: 'grid',
        gap: '0.6rem',
      }}
    >
      <strong>{card?.label}</strong>
      <time dateTime={request.createdAt}>
        {new Date(request.createdAt).toLocaleString('vi-VN')}
      </time>
      <p>{request.context}</p>
      {request.supportedAt ? (
        <>
          <p>Đã hỗ trợ lúc {new Date(request.supportedAt).toLocaleString('vi-VN')}</p>
          {request.result ? <p>{request.result}</p> : null}
        </>
      ) : (
        <>
          <label style={{ display: 'grid', gap: '0.4rem' }}>
            Kết quả hỗ trợ
            <textarea
              className="activity-note-input"
              value={result}
              onChange={(event) => setResult(event.target.value)}
              placeholder="Ghi ngắn nếu bố mẹ muốn"
            />
          </label>
          <Button onClick={() => onSupport(request.id, result.trim())}>Đã hỗ trợ con</Button>
        </>
      )}
      <Button variant="secondary" onClick={() => onOpenAbc(request)}>
        Mở nhật ký ABC
      </Button>
    </article>
  );
}

export function ParentNeedRequests({ requests, onSupport, onOpenAbc }: Props) {
  const pending = requests.filter((request) => !request.supportedAt);
  const supported = requests.filter((request) => request.supportedAt);
  return (
    <section aria-label="Con vừa cần hỗ trợ">
      <Card>
        <h2>Con vừa cần hỗ trợ</h2>
        <p>
          {pending.length
            ? `${pending.length} yêu cầu chờ bố mẹ hỗ trợ`
            : 'Hiện không có yêu cầu đang chờ.'}
        </p>
        <div style={{ display: 'grid', gap: '1rem' }}>
          {pending.map((request) => (
            <RequestRow
              key={request.id}
              request={request}
              onSupport={onSupport}
              onOpenAbc={onOpenAbc}
            />
          ))}
        </div>
        {supported.length ? (
          <details style={{ marginTop: '0.8rem' }}>
            <summary>Đã hỗ trợ ({supported.length})</summary>
            <div style={{ display: 'grid', gap: '1rem' }}>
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
