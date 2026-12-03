import { CheckCircle2 } from 'lucide-react';
import { Badge, Button } from '@/components/ui';
import type { DiscoveryKnowledgeArticle } from '../data/discoveryContent.data';

export interface KnowledgeArticleDetailProps {
  article: DiscoveryKnowledgeArticle;
  isRead: boolean;
  onMarkRead: (articleId: string) => void;
}

export function KnowledgeArticleDetail({
  article,
  isRead,
  onMarkRead,
}: KnowledgeArticleDetailProps) {
  return (
    <article className="knowledge-article-detail">
      <div className="knowledge-article-detail__badges">
        <Badge tone="info">{article.shortTag}</Badge>
        <Badge tone="neutral">{article.readTime}</Badge>
        {isRead ? (
          <Badge tone="success">
            <CheckCircle2 size={12} aria-hidden="true" />
            Đã đọc
          </Badge>
        ) : null}
      </div>

      <p className="knowledge-article-detail__source">{article.sourceLabel}</p>

      <div className="knowledge-article-detail__body">
        {article.paragraphs.map((text) => (
          <p key={text}>{text}</p>
        ))}
      </div>

      <div className="knowledge-article-detail__takeaways">
        <strong>Điểm chính bố mẹ nhớ nhanh:</strong>
        <ul>
          {article.keyTakeaways.map((point) => (
            <li key={point}>{point}</li>
          ))}
        </ul>
      </div>

      <p className="understand-hint">{article.disclaimerNote}</p>

      <div className="knowledge-article-detail__actions">
        <Button
          variant={isRead ? 'secondary' : 'primary'}
          disabled={isRead}
          onClick={() => onMarkRead(article.id)}
        >
          <CheckCircle2 size={16} aria-hidden="true" />
          {isRead ? 'Đã đọc' : 'Đánh dấu đã đọc'}
        </Button>
      </div>
    </article>
  );
}
