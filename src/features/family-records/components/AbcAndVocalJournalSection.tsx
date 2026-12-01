import { useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  Edit3,
  Link2,
  MessageCircleHeart,
  Plus,
  ShieldAlert,
  Sparkles,
  Trash2,
  Volume2,
} from 'lucide-react';
import { Badge, Button, Card, Modal } from '@/components/ui';
import { VocalAudioRecorder } from './VocalAudioRecorder';
import {
  ABC_OBSERVATION_OPTIONS,
  CAREGIVER_VOCAL_TAGS,
  CHILD_REACTION_OPTIONS,
  countIncidentsOnDate,
  formatRecordDateTime,
  PROFILE_SECTION_OPTIONS,
} from '../services/recordsHelpers';
import type {
  AbcIncidentRecord,
  AbcPhysicalObservation,
  CaregiverVocalTag,
  ChildReactionOutcome,
  ProfilePromotionDraft,
  ProfilePromotionSection,
  VocalNoteKind,
  VocalNoteRecord,
} from '../types/familyRecords.types';

export interface AbcAndVocalJournalSectionProps {
  abcIncidents: AbcIncidentRecord[];
  vocalNotes: VocalNoteRecord[];
  confirmedNoIncidentDates: string[];
  todayDateKey: string;
  openAbcNonce?: number;
  abcRequest?: Pick<
    AbcIncidentRecord,
    'id' | 'occurredAt' | 'context' | 'behavior' | 'adultResponse'
  >;
  onConsumeOpenAbcNonce?: () => void;
  onSaveAbc: (record: AbcIncidentRecord) => void;
  onDeleteAbc: (id: string) => void;
  onSaveVocal: (record: VocalNoteRecord) => void;
  onDeleteVocal: (id: string) => void;
  onToggleNoIncidentDate: (dateKey: string) => void;
  onPromoteToProfile?: (draft: ProfilePromotionDraft) => void;
}

function toDatetimeLocalValue(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(
    d.getMinutes()
  )}`;
}

export function AbcAndVocalJournalSection({
  abcIncidents,
  vocalNotes,
  confirmedNoIncidentDates,
  todayDateKey,
  openAbcNonce = 0,
  abcRequest,
  onConsumeOpenAbcNonce,
  onSaveAbc,
  onDeleteAbc,
  onSaveVocal,
  onDeleteVocal,
  onToggleNoIncidentDate,
  onPromoteToProfile,
}: AbcAndVocalJournalSectionProps) {
  const [abcFormOpen, setAbcFormOpen] = useState(false);
  const [abcDraftId, setAbcDraftId] = useState<string>('');
  const [abcOccurredAt, setAbcOccurredAt] = useState<string>(() =>
    toDatetimeLocalValue(new Date().toISOString())
  );
  const [abcContext, setAbcContext] = useState('');
  const [abcAntecedent, setAbcAntecedent] = useState('');
  const [abcBehavior, setAbcBehavior] = useState('');
  const [abcConsequence, setAbcConsequence] = useState('');
  const [abcAdultResponse, setAbcAdultResponse] = useState('');
  const [abcObservations, setAbcObservations] = useState<AbcPhysicalObservation[]>([]);
  const [abcHypothesis, setAbcHypothesis] = useState('');
  const [abcHelpSuccess, setAbcHelpSuccess] = useState(false);
  const submittedAbcRef = useRef<string | null>(null);

  const [vocalFormOpen, setVocalFormOpen] = useState(false);
  const [vocalDraftId, setVocalDraftId] = useState<string>('');
  const [vocalKind, setVocalKind] = useState<VocalNoteKind>('repeated-phrase');
  const [vocalText, setVocalText] = useState('');
  const [vocalRepeatedSource, setVocalRepeatedSource] = useState('');
  const [vocalContext, setVocalContext] = useState('');
  const [vocalGesture, setVocalGesture] = useState('');
  const [vocalAdultResponse, setVocalAdultResponse] = useState('');
  const [vocalAftermath, setVocalAftermath] = useState('');
  const [vocalTag, setVocalTag] = useState<CaregiverVocalTag>('unclear');
  const [vocalReaction, setVocalReaction] = useState<ChildReactionOutcome>('unclear');
  const [vocalLinkedAbcId, setVocalLinkedAbcId] = useState('');
  const [vocalAudioDataUrl, setVocalAudioDataUrl] = useState<string | undefined>(undefined);
  const [vocalAudioDuration, setVocalAudioDuration] = useState<number | undefined>(undefined);
  const submittedVocalRef = useRef<string | null>(null);

  const [promoDraft, setPromoDraft] = useState<ProfilePromotionDraft | null>(null);

  const isTodayConfirmedNoIncident = confirmedNoIncidentDates.includes(todayDateKey);
  const todayAbcCount = countIncidentsOnDate(abcIncidents, todayDateKey);

  const openNewAbcForm = () => {
    const newId = `abc-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    submittedAbcRef.current = null;
    setAbcDraftId(newId);
    setAbcOccurredAt(toDatetimeLocalValue(new Date().toISOString()));
    setAbcContext('');
    setAbcAntecedent('');
    setAbcBehavior('');
    setAbcConsequence('');
    setAbcAdultResponse('');
    setAbcObservations([]);
    setAbcHypothesis('');
    setAbcHelpSuccess(false);
    setAbcFormOpen(true);
  };

  useEffect(() => {
    if (openAbcNonce > 0) {
      const saved = abcRequest && abcIncidents.find((record) => record.id === abcRequest.id);
      if (saved) {
        openEditAbcForm(saved);
      } else {
        openNewAbcForm();
        if (abcRequest) {
          setAbcDraftId(abcRequest.id);
          setAbcOccurredAt(toDatetimeLocalValue(abcRequest.occurredAt));
          setAbcContext(abcRequest.context);
          setAbcBehavior(abcRequest.behavior);
          setAbcAdultResponse(abcRequest.adultResponse);
        }
      }
      onConsumeOpenAbcNonce?.();
    }
  }, [openAbcNonce, onConsumeOpenAbcNonce, abcIncidents, abcRequest]);

  const openEditAbcForm = (record: AbcIncidentRecord) => {
    submittedAbcRef.current = null;
    setAbcDraftId(record.id);
    setAbcOccurredAt(toDatetimeLocalValue(record.occurredAt));
    setAbcContext(record.context);
    setAbcAntecedent(record.antecedent);
    setAbcBehavior(record.behavior);
    setAbcConsequence(record.consequence);
    setAbcAdultResponse(record.adultResponse);
    setAbcObservations(record.observations);
    setAbcHypothesis(record.familyHypothesis ?? '');
    setAbcHelpSuccess(Boolean(record.childAskedHelpSuccess));
    setAbcFormOpen(true);
  };

  const handleSaveAbcSubmit = () => {
    if (!abcDraftId || submittedAbcRef.current === abcDraftId) {
      return;
    }
    submittedAbcRef.current = abcDraftId;
    const occurredDate = abcOccurredAt ? new Date(abcOccurredAt) : new Date();
    const record: AbcIncidentRecord = {
      id: abcDraftId,
      occurredAt: Number.isNaN(occurredDate.getTime())
        ? new Date().toISOString()
        : occurredDate.toISOString(),
      loggedAt: new Date().toISOString(),
      context: abcContext.trim() || 'Ngoài buổi tập',
      antecedent: abcAntecedent.trim() || 'Chưa rõ',
      behavior: abcBehavior.trim() || 'Chưa rõ',
      consequence: abcConsequence.trim() || 'Chưa rõ',
      adultResponse: abcAdultResponse.trim() || 'Chưa ghi rõ',
      observations: abcObservations,
      familyHypothesis: abcHypothesis.trim() || undefined,
      childAskedHelpSuccess: abcHelpSuccess || undefined,
    };
    onSaveAbc(record);
    setAbcFormOpen(false);
  };

  const openNewVocalForm = (linkedAbcId = '') => {
    const newId = `vocal-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    submittedVocalRef.current = null;
    const linked = abcIncidents.find((i) => i.id === linkedAbcId);
    setVocalDraftId(newId);
    setVocalKind('repeated-phrase');
    setVocalText('');
    setVocalRepeatedSource('');
    setVocalContext(linked ? linked.context : '');
    setVocalGesture('');
    setVocalAdultResponse(linked ? linked.adultResponse : '');
    setVocalAftermath('');
    setVocalTag('unclear');
    setVocalReaction('unclear');
    setVocalLinkedAbcId(linkedAbcId);
    setVocalAudioDataUrl(undefined);
    setVocalAudioDuration(undefined);
    setVocalFormOpen(true);
  };

  const handleSaveVocalSubmit = () => {
    const hasContent = Boolean(vocalText.trim() || vocalAudioDataUrl);
    if (!vocalDraftId || submittedVocalRef.current === vocalDraftId || !hasContent) {
      return;
    }
    submittedVocalRef.current = vocalDraftId;
    const linked = abcIncidents.find((i) => i.id === vocalLinkedAbcId);
    const record: VocalNoteRecord = {
      id: vocalDraftId,
      occurredAt: linked ? linked.occurredAt : new Date().toISOString(),
      loggedAt: new Date().toISOString(),
      kind: vocalKind,
      utteranceOrSound: vocalText.trim() || 'Bản ghi âm của con',
      repeatedSource:
        vocalKind === 'repeated-phrase' ? vocalRepeatedSource.trim() || undefined : undefined,
      context: vocalContext.trim() || linked?.context || 'Sinh hoạt hằng ngày',
      expressionOrGesture: vocalGesture.trim() || 'Chưa ghi rõ',
      adultResponse: vocalAdultResponse.trim() || linked?.adultResponse || 'Quan sát nhẹ nhàng',
      aftermath: vocalAftermath.trim() || 'Chưa ghi thêm',
      caregiverTag: vocalTag,
      childReaction: vocalReaction,
      linkedAbcIncidentId: vocalLinkedAbcId || undefined,
      audioDataUrl: vocalAudioDataUrl,
      audioDurationSeconds: vocalAudioDuration,
    };
    onSaveVocal(record);
    setVocalFormOpen(false);
  };

  return (
    <div className="family-records-grid">
      <Card>
        <div className="progress-card-head">
          <div>
            <h3 style={{ fontSize: '1.02rem', fontWeight: 800 }}>
              <ShieldAlert size={18} color="#d97706" aria-hidden="true" />
              Nhật ký ABC ngoài buổi tập ({abcIncidents.length})
            </h3>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
              Ghi nhận sự việc thực tế hoặc lần con xin hỗ trợ thành công, tách riêng quan sát và
              nhận định gia đình.
            </p>
          </div>
          <Button onClick={openNewAbcForm}>
            <Plus size={15} aria-hidden="true" />
            Ghi sự việc
          </Button>
        </div>

        <div className="abc-day-status-bar">
          {todayAbcCount > 0 ? (
            <Badge tone="info">Hôm nay có {todayAbcCount} sự việc ABC đã ghi</Badge>
          ) : isTodayConfirmedNoIncident ? (
            <Badge tone="success">
              <CheckCircle2 size={14} aria-hidden="true" />
              Đã xác nhận hôm nay không có sự việc
            </Badge>
          ) : (
            <Badge tone="neutral">Chưa ghi sự việc cho ngày hôm nay</Badge>
          )}
          <Button
            variant="secondary"
            disabled={todayAbcCount > 0}
            onClick={() => onToggleNoIncidentDate(todayDateKey)}
          >
            {isTodayConfirmedNoIncident
              ? 'Bỏ xác nhận không có sự việc'
              : 'Xác nhận hôm nay không có sự việc'}
          </Button>
        </div>

        {abcFormOpen ? (
          <div className="record-form-box" role="region" aria-label="Biểu mẫu ghi sự việc ABC">
            <div className="record-form-grid">
              <label className="activity-log-field">
                <span className="activity-log-field__label">Thời điểm xảy ra</span>
                <input
                  type="datetime-local"
                  className="activity-note-input"
                  value={abcOccurredAt}
                  onChange={(e) => setAbcOccurredAt(e.target.value)}
                />
              </label>
              <label className="activity-log-field">
                <span className="activity-log-field__label">Bối cảnh sự việc</span>
                <input
                  type="text"
                  className="activity-note-input"
                  placeholder="Ví dụ: Phòng khách khi bật máy hút bụi"
                  value={abcContext}
                  onChange={(e) => setAbcContext(e.target.value)}
                />
              </label>
            </div>

            <div className="abc-observed-block">
              <strong>Điều đã quan sát</strong>
              <label className="activity-log-field">
                <span className="activity-log-field__label">Trước đó có gì?</span>
                <div className="input-with-quick">
                  <input
                    type="text"
                    className="activity-note-input"
                    value={abcAntecedent}
                    onChange={(e) => setAbcAntecedent(e.target.value)}
                    placeholder="Điều diễn ra ngay trước đó"
                  />
                  <Button variant="secondary" onClick={() => setAbcAntecedent('Chưa rõ')}>
                    Chưa rõ
                  </Button>
                </div>
              </label>
              <label className="activity-log-field">
                <span className="activity-log-field__label">Con đã làm gì?</span>
                <div className="input-with-quick">
                  <input
                    type="text"
                    className="activity-note-input"
                    value={abcBehavior}
                    onChange={(e) => setAbcBehavior(e.target.value)}
                    placeholder="Hành động hoặc cách con phản ứng"
                  />
                  <Button variant="secondary" onClick={() => setAbcBehavior('Chưa rõ')}>
                    Chưa rõ
                  </Button>
                </div>
              </label>
              <label className="activity-log-field">
                <span className="activity-log-field__label">Sau đó xảy ra gì?</span>
                <div className="input-with-quick">
                  <input
                    type="text"
                    className="activity-note-input"
                    value={abcConsequence}
                    onChange={(e) => setAbcConsequence(e.target.value)}
                    placeholder="Diễn biến tiếp theo"
                  />
                  <Button variant="secondary" onClick={() => setAbcConsequence('Chưa rõ')}>
                    Chưa rõ
                  </Button>
                </div>
              </label>
              <label className="activity-log-field">
                <span className="activity-log-field__label">Người lớn đã phản hồi ra sao</span>
                <input
                  type="text"
                  className="activity-note-input"
                  value={abcAdultResponse}
                  onChange={(e) => setAbcAdultResponse(e.target.value)}
                  placeholder="Cách bố mẹ/người thân đáp lại"
                />
              </label>
            </div>

            <div className="abc-hypothesis-block">
              <div className="activity-log-field">
                <span className="activity-log-field__label">Quan sát thể chất (tùy chọn)</span>
                <div className="pill-group">
                  {ABC_OBSERVATION_OPTIONS.map((opt) => {
                    const checked = abcObservations.includes(opt.value);
                    return (
                      <label key={opt.value} className="reward-toggle-row">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={(e) =>
                            setAbcObservations((prev) =>
                              e.target.checked
                                ? [...prev, opt.value]
                                : prev.filter((item) => item !== opt.value)
                            )
                          }
                        />
                        {opt.label}
                      </label>
                    );
                  })}
                </div>
              </div>

              <label className="activity-log-field">
                <span className="activity-log-field__label">Gia đình nghĩ có thể do…</span>
                <input
                  type="text"
                  className="activity-note-input"
                  value={abcHypothesis}
                  onChange={(e) => setAbcHypothesis(e.target.value)}
                  placeholder="Ví dụ: Con mệt, quá ồn hoặc đang khó chịu"
                />
              </label>

              <label className="reward-toggle-row">
                <input
                  type="checkbox"
                  checked={abcHelpSuccess}
                  onChange={(e) => setAbcHelpSuccess(e.target.checked)}
                />
                Con chủ động xin hỗ trợ thành công
              </label>
            </div>

            <div className="sos-modal-actions">
              <Button onClick={handleSaveAbcSubmit}>Lưu sự việc ABC</Button>
              <Button variant="secondary" onClick={() => setAbcFormOpen(false)}>
                Hủy
              </Button>
            </div>
          </div>
        ) : null}

        {abcIncidents.length === 0 ? (
          <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
            Chưa có sự việc ABC nào được lưu.
          </p>
        ) : (
          <div className="activity-log-list">
            {abcIncidents.map((item) => (
              <article key={item.id} className="activity-log-item">
                <div className="activity-log-item__head">
                  <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap' }}>
                    <strong>{item.context}</strong>
                    {item.childAskedHelpSuccess ? (
                      <Badge tone="success">Xin hỗ trợ thành công</Badge>
                    ) : null}
                    {item.observations.map((obs) => (
                      <Badge key={obs} tone="warning">
                        {ABC_OBSERVATION_OPTIONS.find((o) => o.value === obs)?.label ?? obs}
                      </Badge>
                    ))}
                  </div>
                  <span className="activity-log-item__time">
                    {formatRecordDateTime(item.occurredAt)}
                  </span>
                </div>

                <div className="abc-split-view">
                  <div className="abc-observed-block">
                    <strong>Điều đã quan sát</strong>
                    <p>Trước đó: {item.antecedent}</p>
                    <p>Con làm: {item.behavior}</p>
                    <p>Sau đó: {item.consequence}</p>
                    <p>Phản hồi người lớn: {item.adultResponse}</p>
                  </div>
                  {item.familyHypothesis ? (
                    <div className="abc-hypothesis-block">
                      <strong>Gia đình nghĩ có thể do…</strong>
                      <p>{item.familyHypothesis}</p>
                    </div>
                  ) : null}
                </div>

                <div className="record-card-actions">
                  <Button variant="secondary" onClick={() => openEditAbcForm(item)}>
                    <Edit3 size={14} aria-hidden="true" />
                    Sửa
                  </Button>
                  <Button variant="secondary" onClick={() => openNewVocalForm(item.id)}>
                    <Link2 size={14} aria-hidden="true" />
                    Bổ sung Âm &amp; lời
                  </Button>
                  {onPromoteToProfile ? (
                    <Button
                      variant="secondary"
                      onClick={() =>
                        setPromoDraft({
                          sourceType: 'abc',
                          sourceId: item.id,
                          targetSection: 'triggers',
                          text: item.familyHypothesis || `${item.context}: ${item.adultResponse}`,
                          shareWithGrandparents: false,
                        })
                      }
                    >
                      <Sparkles size={14} aria-hidden="true" />
                      Đưa vào Hồ sơ Hiểu Con
                    </Button>
                  ) : null}
                  <Button variant="secondary" onClick={() => onDeleteAbc(item.id)}>
                    <Trash2 size={14} aria-hidden="true" />
                    Xóa
                  </Button>
                </div>
              </article>
            ))}
          </div>
        )}
      </Card>

      <Card>
        <div className="progress-card-head">
          <div>
            <h3 style={{ fontSize: '1.02rem', fontWeight: 800 }}>
              <MessageCircleHeart size={18} color="#0284c7" aria-hidden="true" />
              Âm và lời của con ({vocalNotes.length})
            </h3>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
              Ghi âm thanh con tạo hoặc câu nguyên văn con nhắc lại theo quan sát thực tế.
            </p>
          </div>
          <Button variant="secondary" onClick={() => openNewVocalForm()}>
            <Plus size={15} aria-hidden="true" />
            Ghi Âm và lời của con
          </Button>
        </div>

        {vocalFormOpen ? (
          <div className="record-form-box" role="region" aria-label="Biểu mẫu Âm và lời của con">
            <div className="pill-group" role="tablist" aria-label="Phân loại âm và lời">
              <button
                type="button"
                role="tab"
                aria-selected={vocalKind === 'sound'}
                aria-pressed={vocalKind === 'sound'}
                className={`pill-btn ${vocalKind === 'sound' ? 'pill-btn--active' : ''}`}
                onClick={() => setVocalKind('sound')}
              >
                Âm thanh con tạo
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={vocalKind === 'repeated-phrase'}
                aria-pressed={vocalKind === 'repeated-phrase'}
                className={`pill-btn ${vocalKind === 'repeated-phrase' ? 'pill-btn--active' : ''}`}
                onClick={() => setVocalKind('repeated-phrase')}
              >
                Câu nguyên văn con nhắc lại
              </button>
            </div>

            {vocalKind === 'sound' ? (
              <div className="vocal-kind-guide vocal-kind-guide--sound" role="note">
                <strong>Chế độ: Âm thanh con tạo (âm tự phát / ngân nga)</strong>
                <p>
                  Dùng cho âm không thành câu chữ rõ như ngân nga “ư ư”, reo vui “a a”, âm rít hoặc
                  tiếng lặp giúp con tự điều hòa cảm giác.
                </p>
              </div>
            ) : (
              <div className="vocal-kind-guide vocal-kind-guide--repeated" role="note">
                <strong>Chế độ: Câu nguyên văn con nhắc lại (nhại lời / echolalia)</strong>
                <p>
                  Ghi lại nguyên văn câu con lặp lại từ người lớn, tivi hoặc thói quen quen thuộc.
                  Trẻ lặp lại câu hỏi (“Con uống nước không?”) chưa chắc là đồng ý — cần nhìn phản
                  ứng thực tế sau đó.
                </p>
              </div>
            )}

            <label className="activity-log-field">
              <span className="activity-log-field__label">
                {vocalKind === 'sound'
                  ? 'Âm thanh con phát ra (mô tả âm)'
                  : 'Câu nguyên văn con nhắc lại'}
              </span>
              <input
                type="text"
                aria-label="Câu nói nguyên văn hoặc âm thanh"
                className="activity-note-input"
                value={vocalText}
                onChange={(e) => setVocalText(e.target.value)}
                placeholder={
                  vocalKind === 'sound'
                    ? 'Ví dụ: ngân nga "ư ư là lá", reo "a a a" hoặc rít nhẹ'
                    : 'Ví dụ: "Con uống nước không?", "Đi chơi siêu thị nhé"'
                }
              />
            </label>

            {vocalKind === 'sound' ? (
              <div className="activity-log-field">
                <span className="activity-log-field__label">
                  Chọn nhanh kiểu âm thanh (nếu khớp)
                </span>
                <div className="pill-group">
                  {['Ngân nga "ưm ưm"', 'Reo vui "a a"', 'Âm trầm đều khi tập trung'].map(
                    (sample) => (
                      <button
                        key={sample}
                        type="button"
                        className="pill-btn"
                        onClick={() => setVocalText(sample)}
                      >
                        + {sample}
                      </button>
                    )
                  )}
                </div>
              </div>
            ) : (
              <div className="activity-log-field">
                <span className="activity-log-field__label">
                  Nguồn câu con nhắc lại (nếu nhận ra)
                </span>
                <div className="pill-group">
                  {[
                    'Lời người lớn vừa nói',
                    'Câu trong phim / bài hát',
                    'Câu quen hằng ngày',
                    'Chưa rõ nguồn',
                  ].map((source) => (
                    <button
                      key={source}
                      type="button"
                      aria-pressed={vocalRepeatedSource === source}
                      className={`pill-btn ${vocalRepeatedSource === source ? 'pill-btn--active' : ''}`}
                      onClick={() =>
                        setVocalRepeatedSource((prev) => (prev === source ? '' : source))
                      }
                    >
                      {source}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <VocalAudioRecorder
              audioDataUrl={vocalAudioDataUrl}
              durationSeconds={vocalAudioDuration}
              onChange={(nextUrl, nextDur) => {
                setVocalAudioDataUrl(nextUrl);
                setVocalAudioDuration(nextDur);
              }}
            />

            <div className="record-form-grid">
              <label className="activity-log-field">
                <span className="activity-log-field__label">Hoàn cảnh</span>
                <input
                  type="text"
                  className="activity-note-input"
                  value={vocalContext}
                  onChange={(e) => setVocalContext(e.target.value)}
                  placeholder={
                    vocalKind === 'sound'
                      ? 'Ví dụ: Lúc đang xếp xe ô tô hoặc khi phòng hơi ồn'
                      : 'Ví dụ: Bố vừa hỏi xong hoặc khi con nhìn thấy tủ lạnh'
                  }
                />
              </label>
              <label className="activity-log-field">
                <span className="activity-log-field__label">Nét mặt hoặc cử chỉ</span>
                <input
                  type="text"
                  className="activity-note-input"
                  value={vocalGesture}
                  onChange={(e) => setVocalGesture(e.target.value)}
                  placeholder={
                    vocalKind === 'sound'
                      ? 'Ví dụ: Nhún nhảy, mỉm cười hoặc đưa tay bịt tai'
                      : 'Ví dụ: Nhìn cốc nước, kéo tay mẹ hoặc nhìn đi chỗ khác'
                  }
                />
              </label>
            </div>

            <div className="record-form-grid">
              <label className="activity-log-field">
                <span className="activity-log-field__label">Cách người lớn đáp</span>
                <input
                  type="text"
                  className="activity-note-input"
                  value={vocalAdultResponse}
                  onChange={(e) => setVocalAdultResponse(e.target.value)}
                  placeholder={
                    vocalKind === 'sound'
                      ? 'Ví dụ: Ngồi cạnh yên lặng hoặc giảm bớt âm lượng phòng'
                      : 'Ví dụ: Đưa 2 lựa chọn thật (cốc nước / đồ chơi) để con chọn'
                  }
                />
              </label>
              <label className="activity-log-field">
                <span className="activity-log-field__label">Điều xảy ra sau đó</span>
                <input
                  type="text"
                  className="activity-note-input"
                  value={vocalAftermath}
                  onChange={(e) => setVocalAftermath(e.target.value)}
                  placeholder={
                    vocalKind === 'sound'
                      ? 'Ví dụ: Con ngân nga thêm vài giây rồi bình tĩnh chơi tiếp'
                      : 'Ví dụ: Con quay đi (từ chối) hoặc cầm cốc uống ngay'
                  }
                />
              </label>
            </div>

            <div className="record-form-grid">
              <label className="activity-log-field">
                <span className="activity-log-field__label">Phản ứng thực tế của con</span>
                <select
                  className="schedule-today-select"
                  value={vocalReaction}
                  onChange={(e) => setVocalReaction(e.target.value as ChildReactionOutcome)}
                >
                  {CHILD_REACTION_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </label>

              <label className="activity-log-field">
                <span className="activity-log-field__label">Gắn vào sự việc ABC có sẵn</span>
                <select
                  className="schedule-today-select"
                  value={vocalLinkedAbcId}
                  onChange={(e) => {
                    const id = e.target.value;
                    setVocalLinkedAbcId(id);
                    const matched = abcIncidents.find((i) => i.id === id);
                    if (matched && !vocalContext) {
                      setVocalContext(matched.context);
                    }
                  }}
                >
                  <option value="">Không gắn (ghi độc lập)</option>
                  {abcIncidents.map((abc) => (
                    <option key={abc.id} value={abc.id}>
                      {abc.context} ({formatRecordDateTime(abc.occurredAt)})
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <div className="activity-log-field">
              <span className="activity-log-field__label">Nhận xét của người chăm sóc</span>
              <div className="pill-group">
                {CAREGIVER_VOCAL_TAGS.map((tag) => (
                  <button
                    key={tag.value}
                    type="button"
                    aria-pressed={vocalTag === tag.value}
                    className={`pill-btn ${vocalTag === tag.value ? 'pill-btn--active' : ''}`}
                    onClick={() => setVocalTag(tag.value)}
                  >
                    {tag.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="sos-modal-actions">
              <Button
                onClick={handleSaveVocalSubmit}
                disabled={!vocalText.trim() && !vocalAudioDataUrl}
              >
                Lưu ghi chú âm và lời
              </Button>
              <Button variant="secondary" onClick={() => setVocalFormOpen(false)}>
                Hủy
              </Button>
            </div>
          </div>
        ) : null}

        {vocalNotes.length === 0 ? (
          <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
            Chưa có ghi chú “Âm và lời của con”.
          </p>
        ) : (
          <div className="activity-log-list">
            {vocalNotes.map((note) => {
              const currentTagLabel =
                CAREGIVER_VOCAL_TAGS.find((t) => t.value === note.caregiverTag)?.label ??
                note.caregiverTag;
              const reactionLabel =
                CHILD_REACTION_OPTIONS.find((r) => r.value === note.childReaction)?.label ?? null;
              return (
                <article key={note.id} className="activity-log-item">
                  <div className="activity-log-item__head">
                    <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap' }}>
                      <strong>“{note.utteranceOrSound}”</strong>
                      <Badge tone={note.kind === 'sound' ? 'info' : 'warning'}>
                        {note.kind === 'sound' ? 'Âm thanh con tạo' : 'Câu nguyên văn nhắc lại'}
                      </Badge>
                      <Badge tone="neutral">{currentTagLabel}</Badge>
                      {reactionLabel ? <Badge tone="neutral">{reactionLabel}</Badge> : null}
                      {note.repeatedSource ? (
                        <Badge tone="neutral">{note.repeatedSource}</Badge>
                      ) : null}
                      {note.linkedAbcIncidentId ? (
                        <Badge tone="warning">Liên kết sự việc ABC</Badge>
                      ) : null}
                    </div>
                    <span className="activity-log-item__time">
                      {formatRecordDateTime(note.occurredAt)}
                    </span>
                  </div>

                  <p style={{ fontSize: '0.84rem' }}>
                    <strong>Hoàn cảnh:</strong> {note.context} • <strong>Cử chỉ/Nét mặt:</strong>{' '}
                    {note.expressionOrGesture}
                  </p>
                  <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                    <strong>Đáp lại:</strong> {note.adultResponse} → <strong>Sau đó:</strong>{' '}
                    {note.aftermath}
                  </p>

                  {note.audioDataUrl ? (
                    <div className="vocal-audio-player-box">
                      <span className="vocal-audio-player-label">
                        <Volume2 size={14} aria-hidden="true" />
                        Audio đã ghi âm
                        {note.audioDurationSeconds ? ` (${note.audioDurationSeconds} giây)` : ''}
                      </span>
                      <audio
                        controls
                        preload="metadata"
                        src={note.audioDataUrl}
                        aria-label={`Nghe lại âm thanh: ${note.utteranceOrSound}`}
                      />
                    </div>
                  ) : null}

                  <div className="pill-group" aria-label="Sửa nhận xét của người chăm sóc">
                    {CAREGIVER_VOCAL_TAGS.map((tag) => (
                      <button
                        key={tag.value}
                        type="button"
                        aria-pressed={note.caregiverTag === tag.value}
                        className={`pill-btn ${note.caregiverTag === tag.value ? 'pill-btn--active' : ''}`}
                        onClick={() => onSaveVocal({ ...note, caregiverTag: tag.value })}
                      >
                        {tag.label}
                      </button>
                    ))}
                  </div>

                  <div className="record-card-actions">
                    {onPromoteToProfile ? (
                      <Button
                        variant="secondary"
                        onClick={() =>
                          setPromoDraft({
                            sourceType: 'vocal',
                            sourceId: note.id,
                            targetSection:
                              note.caregiverTag === 'happy' ? 'interests' : 'communication',
                            text:
                              note.caregiverTag === 'happy'
                                ? `Con thích ${note.utteranceOrSound} (${note.context})`
                                : `Khi ${note.expressionOrGesture}, con có thể nhắc "${note.utteranceOrSound}"`,
                            shareWithGrandparents: false,
                          })
                        }
                      >
                        <Sparkles size={14} aria-hidden="true" />
                        Đưa vào Hồ sơ Hiểu Con
                      </Button>
                    ) : null}
                    <Button variant="secondary" onClick={() => onDeleteVocal(note.id)}>
                      <Trash2 size={14} aria-hidden="true" />
                      Xóa
                    </Button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </Card>

      <Modal
        isOpen={Boolean(promoDraft)}
        title="Xem trước & đưa vào Hồ sơ Hiểu Con"
        onClose={() => setPromoDraft(null)}
      >
        {promoDraft ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
            <label className="activity-log-field">
              <span className="activity-log-field__label">Mục trong Hồ sơ Hiểu Con</span>
              <select
                className="schedule-today-select"
                value={promoDraft.targetSection}
                onChange={(e) =>
                  setPromoDraft({
                    ...promoDraft,
                    targetSection: e.target.value as ProfilePromotionSection,
                  })
                }
              >
                {PROFILE_SECTION_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </label>

            <label className="activity-log-field">
              <span className="activity-log-field__label">Nội dung đưa vào Hồ sơ Hiểu Con</span>
              <textarea
                rows={3}
                className="activity-note-input"
                value={promoDraft.text}
                onChange={(e) => setPromoDraft({ ...promoDraft, text: e.target.value })}
              />
            </label>

            <label className="reward-toggle-row">
              <input
                type="checkbox"
                checked={promoDraft.shareWithGrandparents}
                onChange={(e) =>
                  setPromoDraft({ ...promoDraft, shareWithGrandparents: e.target.checked })
                }
              />
              Chia sẻ mục này ở chế độ Cho ông bà xem &amp; bản in
            </label>

            <div className="sos-modal-actions">
              <Button
                onClick={() => {
                  if (!promoDraft.text.trim()) return;
                  onPromoteToProfile?.({ ...promoDraft, text: promoDraft.text.trim() });
                  setPromoDraft(null);
                }}
              >
                Xác nhận đưa vào hồ sơ
              </Button>
              <Button variant="secondary" onClick={() => setPromoDraft(null)}>
                Đóng
              </Button>
            </div>
          </div>
        ) : null}
      </Modal>
    </div>
  );
}
