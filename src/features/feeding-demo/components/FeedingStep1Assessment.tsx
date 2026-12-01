import { useState } from 'react';
import { AlertTriangle, ArrowRight, Check, Sparkles, Utensils } from 'lucide-react';
import { Badge, Button, Card } from '@/components/ui';
import { FEEDING_SYMPTOM_OPTIONS, SAMPLE_PRESET_SYMPTOMS } from '../data/feedingDemo.data';
import type { FeedingSymptomId } from '../types/feedingDemo.types';

export interface FeedingStep1AssessmentProps {
  selectedSymptoms: FeedingSymptomId[];
  onChangeSymptoms: (next: FeedingSymptomId[]) => void;
  onNext: () => void;
}

export function FeedingStep1Assessment({
  selectedSymptoms,
  onChangeSymptoms,
  onNext,
}: FeedingStep1AssessmentProps) {
  const [error, setError] = useState('');

  const handleToggle = (id: FeedingSymptomId) => {
    const exists = selectedSymptoms.includes(id);
    const next = exists
      ? selectedSymptoms.filter((item) => item !== id)
      : [...selectedSymptoms, id];
    onChangeSymptoms(next);
    if (next.length > 0) {
      setError('');
    }
  };

  const handleApplyPreset = () => {
    onChangeSymptoms([...SAMPLE_PRESET_SYMPTOMS]);
    setError('');
  };

  const handleContinue = () => {
    if (selectedSymptoms.length === 0) {
      setError('Vui lòng chọn ít nhất 1 biểu hiện kén ăn của con trước khi sang Bước 2.');
      return;
    }
    setError('');
    onNext();
  };

  return (
    <div className="mobile-stack">
      <Card>
        <div className="progress-card-head">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Utensils size={20} color="#16a34a" aria-hidden="true" />
            <h2 style={{ fontSize: '1.15rem', fontWeight: 800 }}>
              Bước 1: Nhận diện tình trạng kén ăn của con
            </h2>
          </div>
          <Badge tone="info"> Đã chọn {selectedSymptoms.length}/5</Badge>
        </div>

        <p style={{ fontSize: '0.93rem', color: 'var(--text-secondary)' }}>
          Đánh dấu các biểu hiện giống với bữa ăn hằng ngày của bé để ứng dụng gợi ý đúng phương
          pháp làm quen không ép ăn.
        </p>

        <div>
          <Button variant="secondary" className="btn-eval" onClick={handleApplyPreset}>
            <Sparkles size={16} aria-hidden="true" />
            Chọn nhanh ví dụ: Bé chỉ ăn cơm/mì, kén rau
          </Button>
        </div>

        <div className="mobile-stack" style={{ gap: '0.65rem' }}>
          {FEEDING_SYMPTOM_OPTIONS.map((item) => {
            const active = selectedSymptoms.includes(item.id);
            return (
              <button
                key={item.id}
                type="button"
                aria-pressed={active}
                onClick={() => handleToggle(item.id)}
                className={`feeding-symptom-card ${active ? 'feeding-symptom-card--active' : ''}`}
              >
                <div className="feeding-symptom-card__check" aria-hidden="true">
                  {active ? <Check size={16} /> : null}
                </div>
                <div style={{ textAlign: 'left', flex: 1 }}>
                  <strong style={{ display: 'block', fontSize: '0.95rem' }}>{item.title}</strong>
                  <span style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                    {item.description}
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        {error ? (
          <p className="error-text" role="alert">
            {error}
          </p>
        ) : null}
      </Card>

      <Card className="feeding-science-card">
        <h3 style={{ fontSize: '1rem', fontWeight: 800, color: '#0f766e' }}>
          Vì sao con lại như vậy? (Góc nhìn khoa học giác quan)
        </h3>
        <p style={{ fontSize: '0.9rem', lineHeight: 1.55 }}>
          Nghiên cứu ghi nhận khoảng <strong>70,4%</strong> trẻ phổ tự kỷ có hành vi ăn uống chọn
          lọc cao và tới <strong>92%</strong> ưu tiên nhóm tinh bột màu trắng/be (
          <em>Beige Diet</em>: cơm trắng, mì, bánh mì, đồ giòn) vì màu sắc và độ giòn luôn đồng
          nhất, dễ dự đoán. Rau xanh vừa có màu đậm, mùi hăng nhẹ, vừa biến đổi độ mềm xơ khiến 5
          giác quan của con quá tải cùng lúc; nguy cơ táo bón cũng cao gấp <strong>3,9 lần</strong>,
          làm con đầy bụng và càng sợ ăn.
        </p>
      </Card>

      <Card className="feeding-redflag-card">
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.6rem' }}>
          <AlertTriangle size={20} color="#dc2626" style={{ flexShrink: 0, marginTop: 2 }} />
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
            <strong style={{ fontSize: '0.94rem', color: '#991b1b' }}>
              Ranh giới hỗ trợ &amp; Cờ đỏ cần gặp bác sĩ chuyên khoa
            </strong>
            <p style={{ fontSize: '0.85rem', color: '#7f1d1d', lineHeight: 1.5 }}>
              Ứng dụng hỗ trợ xây dựng thói quen ăn uống tích cực tại nhà, không thay thế chẩn đoán
              y khoa. Gia đình cần đưa bé khám Bác sĩ Nhi tiêu hóa / Dinh dưỡng hoặc chuyên viên
              OT–SLP nếu: tổng thực đơn dưới 10–15 món, bỏ hoàn toàn 1 nhóm chất, sụt cân, ho sặc /
              nôn ói liên tục khi nuốt hoặc táo bón phân cứng kéo dài trên 2 tuần.
            </p>
          </div>
        </div>
      </Card>

      <div className="mobile-card-actions" style={{ justifyContent: 'flex-end' }}>
        <Button onClick={handleContinue}>
          Tiếp tục sang Bước 2: Học liệu &amp; Video
          <ArrowRight size={16} aria-hidden="true" />
        </Button>
      </div>
    </div>
  );
}
