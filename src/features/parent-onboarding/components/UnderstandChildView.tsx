import { useState } from 'react';
import { AlertCircle, BookOpen, CalendarCheck2, CheckCircle2, Compass } from 'lucide-react';
import { Badge, Button, Card } from '@/components/ui';
import type { ProblemId } from '@/types/care';
import type { JourneyReadinessInput, ParentStage, ProfileSection } from '@/types/parentJourney';
import { PARENT_STAGE_OPTIONS, PROFILE_SECTIONS_META } from '../data/profileSections.data';
import {
  changeJourneyStage,
  getCompanionSummaryFromCapabilities,
  getProfileSectionStatus,
  type ProfileSectionStatus,
} from '../services/journeyDraft';
import { PROFILE_SECTION_ORDER, getJourneyReadiness } from '../services/journeyReadiness';
import { ProfileSectionForm } from './ProfileSectionForm';

export interface UnderstandChildViewProps {
  input: JourneyReadinessInput;
  saveStatus?: 'idle' | 'saving' | 'saved' | 'error';
  onChange: (next: JourneyReadinessInput) => void;
  onRetrySave?: () => void;
  onExploreMaterials?: (concerns: ProblemId[]) => void;
  onPreviewPlan?: () => void;
  initialSection?: ProfileSection | null;
  onBack?: () => void;
}

const STATUS_BADGE: Record<
  ProfileSectionStatus,
  { label: string; tone: 'neutral' | 'warning' | 'success' }
> = {
  'not-started': { label: 'Chưa bắt đầu', tone: 'neutral' },
  'in-progress': { label: 'Đang điền', tone: 'warning' },
  completed: { label: 'Đã xác nhận', tone: 'success' },
};

export function UnderstandChildView({
  input,
  saveStatus = 'idle',
  onChange,
  onRetrySave,
  onExploreMaterials,
  onPreviewPlan,
  initialSection = null,
  onBack,
}: UnderstandChildViewProps) {
  const [activeSection, setActiveSection] = useState<ProfileSection | null>(initialSection);

  const readiness = getJourneyReadiness(input);
  const currentStage = PARENT_STAGE_OPTIONS.find((opt) => opt.id === input.journey.stage);
  const companionSummary = getCompanionSummaryFromCapabilities(input.onboarding.draftCapabilities);

  const confirmedCount = PROFILE_SECTION_ORDER.filter(
    (sec) => getProfileSectionStatus(sec, input) === 'completed'
  ).length;

  const handleStageSelect = (stage: ParentStage) => {
    onChange(changeJourneyStage(input, stage));
  };

  const handleAfterConfirm = (confirmedSection: ProfileSection) => {
    const idx = PROFILE_SECTION_ORDER.indexOf(confirmedSection);
    if (idx >= 0 && idx < PROFILE_SECTION_ORDER.length - 1) {
      setActiveSection(PROFILE_SECTION_ORDER[idx + 1]!);
    }
  };

  const missingLabels = readiness.missingSections.map(
    (id) => PROFILE_SECTIONS_META.find((m) => m.id === id)?.title ?? id
  );

  return (
    <section className="understand-child-view" aria-label="Hiểu con và chuẩn bị lộ trình">
      <Card className="understand-hero-card">
        <div className="understand-hero-card__top">
          <div>
            <h2>Hiểu con từng bước</h2>
            <p>
              Chia sẻ theo nhịp thoải mái. Bố mẹ có thể lưu tạm, quay lại sửa hoặc xem học liệu bất
              kỳ lúc nào.
            </p>
          </div>
          <div className="understand-save-meta">
            <Badge tone="info">
              {confirmedCount}/{PROFILE_SECTION_ORDER.length} phần đã xác nhận
            </Badge>
            {saveStatus === 'saving' ? <Badge tone="warning">Đang lưu...</Badge> : null}
            {saveStatus === 'saved' ? <Badge tone="success">Đã lưu</Badge> : null}
          </div>
        </div>

        {saveStatus === 'error' ? (
          <div className="understand-error-banner" role="alert">
            <AlertCircle size={16} aria-hidden="true" />
            <span>Không thể lưu thay đổi vào trình duyệt lúc này.</span>
            {onRetrySave ? (
              <Button variant="secondary" onClick={onRetrySave}>
                Thử lưu lại
              </Button>
            ) : null}
          </div>
        ) : null}

        {onBack ? (
          <div>
            <Button variant="secondary" onClick={onBack}>
              Quay lại
            </Button>
          </div>
        ) : null}
      </Card>

      <Card className="understand-stage-card">
        <h3>Hiện tại gia đình đang ở bước nào?</h3>
        <div className="understand-stage-grid">
          {PARENT_STAGE_OPTIONS.map((option) => {
            const active = input.journey.stage === option.id;
            return (
              <button
                key={option.id}
                type="button"
                aria-pressed={active}
                className={`understand-stage-option ${
                  active ? 'understand-stage-option--active' : ''
                }`}
                onClick={() => handleStageSelect(option.id)}
              >
                <strong>{option.title}</strong>
                <span>{option.shortDescription}</span>
              </button>
            );
          })}
        </div>
        {currentStage ? (
          <p className="understand-stage-note" role="note">
            <Compass size={15} aria-hidden="true" />
            <span>{currentStage.guidanceNote}</span>
          </p>
        ) : null}
      </Card>

      <div className="understand-overview-grid">
        {PROFILE_SECTIONS_META.map((meta) => {
          const status = getProfileSectionStatus(meta.id, input);
          const badge = STATUS_BADGE[status];
          const isOpen = activeSection === meta.id;
          return (
            <button
              key={meta.id}
              type="button"
              aria-expanded={isOpen}
              className={`understand-section-pill ${isOpen ? 'understand-section-pill--open' : ''}`}
              onClick={() => setActiveSection((prev) => (prev === meta.id ? null : meta.id))}
            >
              <div className="understand-section-pill__head">
                <span className="understand-section-step">{meta.stepNumber}</span>
                <Badge tone={badge.tone}>
                  {status === 'completed' ? <CheckCircle2 size={12} aria-hidden="true" /> : null}
                  {badge.label}
                </Badge>
              </div>
              <strong>{meta.title}</strong>
              <span className="understand-section-pill__desc">{meta.shortDescription}</span>
            </button>
          );
        })}
      </div>

      {activeSection ? (
        <ProfileSectionForm
          section={activeSection}
          input={input}
          onChange={onChange}
          onAfterConfirm={handleAfterConfirm}
          onExploreMaterials={onExploreMaterials}
        />
      ) : null}

      {companionSummary.length > 0 || input.journey.externalAssessment?.summary ? (
        <Card className="understand-summary-card">
          <h3>Tóm tắt đồng hành hiện tại</h3>
          {companionSummary.length > 0 ? (
            <div className="understand-summary-pills">
              {companionSummary.map((item) => (
                <Badge key={item.label} tone="info">
                  {item.label}: {item.value}
                </Badge>
              ))}
            </div>
          ) : null}
          {input.journey.externalAssessment?.summary ? (
            <div className="understand-external-summary">
              <div className="understand-external-summary__head">
                <strong>Ghi chú đánh giá</strong>
                <Badge tone="info">Phụ huynh cung cấp</Badge>
              </div>
              {input.journey.externalAssessment.provider ? (
                <p className="understand-hint">{input.journey.externalAssessment.provider}</p>
              ) : null}
              <p>{input.journey.externalAssessment.summary}</p>
            </div>
          ) : null}
        </Card>
      ) : null}

      <Card className="understand-footer-cta">
        <div className="understand-footer-cta__info">
          {readiness.canPreviewPlan ? (
            <strong>Đã đủ 4 phần — sẵn sàng xem bản nháp lộ trình 4 tuần.</strong>
          ) : (
            <p>
              <strong>Còn thiếu để tạo lịch 4 tuần:</strong> {missingLabels.join(', ')}.
            </p>
          )}
        </div>
        <div className="understand-footer-cta__actions">
          {onExploreMaterials ? (
            <Button
              variant="secondary"
              disabled={!readiness.canSuggestMaterials}
              onClick={() => onExploreMaterials(input.journey.concernIds)}
            >
              <BookOpen size={16} aria-hidden="true" />
              Xem gợi ý học liệu
            </Button>
          ) : null}
          {onPreviewPlan ? (
            <Button disabled={!readiness.canPreviewPlan} onClick={onPreviewPlan}>
              <CalendarCheck2 size={16} aria-hidden="true" />
              Xem bản nháp lộ trình 4 tuần
            </Button>
          ) : null}
        </div>
      </Card>
    </section>
  );
}
