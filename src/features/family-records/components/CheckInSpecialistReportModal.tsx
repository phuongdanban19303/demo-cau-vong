import { useState } from 'react';
import { Check, ChevronDown, ClipboardCopy, FileText, Sparkles, Stethoscope } from 'lucide-react';
import { CHECKIN_3D_ILLUSTRATIONS } from '@/assets/illustrations';
import type {
  SpecialistReportSectionKey,
  SpecialistSevenDayReportData,
} from '@/features/family-records/services/specialistReport';
import styles from './DailyCheckInCard.module.css';

const SECTION_ART: Record<SpecialistReportSectionKey, string> = {
  food: CHECKIN_3D_ILLUSTRATIONS.food,
  sleep: CHECKIN_3D_ILLUSTRATIONS.sleep,
  toileting: CHECKIN_3D_ILLUSTRATIONS.toileting,
  mood: CHECKIN_3D_ILLUSTRATIONS.mood,
  communication: CHECKIN_3D_ILLUSTRATIONS.communication,
};

export interface CheckInSpecialistReportModalProps {
  report: SpecialistSevenDayReportData;
  copied: boolean;
  onCopy: () => void;
  onBack: () => void;
}

export function CheckInSpecialistReportModal({
  report,
  copied,
  onCopy,
  onBack,
}: CheckInSpecialistReportModalProps) {
  const [showPlainText, setShowPlainText] = useState(false);

  return (
    <div className={styles.reportModalShell}>
      <div className={styles.reportModalScroll}>
        <div className={styles.reportHeroBanner}>
          <span className={styles.reportHeroIcon} aria-hidden="true">
            <Stethoscope size={20} />
          </span>
          <div className={styles.reportHeroCopy}>
            <span className={styles.reportHeroKicker}>Phiếu tổng hợp gửi chuyên viên</span>
            <p className={styles.reportHeroRange}>{report.rangeLabel}</p>
            <div className={styles.reportHeroBadges}>
              {report.ageYears !== undefined ? (
                <span className={styles.reportMetaBadge}>Trẻ {report.ageYears} tuổi</span>
              ) : null}
              <span className={styles.reportMetaBadge}>{report.totalCount} ghi nhận</span>
            </div>
          </div>
        </div>

        <div className={styles.reportSectionList} role="region" aria-label="Tóm tắt 5 hạng mục">
          {report.sections.map((section) => (
            <div
              key={section.key}
              className={styles.reportSectionCard}
              data-section={section.key}
              data-empty={section.hasData ? undefined : 'true'}
            >
              <span className={styles.reportSectionArtWrap} aria-hidden="true">
                <img src={SECTION_ART[section.key]} alt="" className={styles.reportSectionArt} />
              </span>
              <div className={styles.reportSectionBody}>
                <strong className={styles.reportSectionTitle}>{section.title}</strong>
                <div className={styles.reportSectionLines}>
                  {section.lines.map((line) => (
                    <p key={line} className={styles.reportSectionLine}>
                      {line}
                    </p>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>

        {report.insights.length > 0 ? (
          <div
            className={styles.reportInsightsBox}
            role="region"
            aria-label="Điểm cần lưu ý khi trao đổi chuyên viên"
          >
            <div className={styles.reportInsightsHeader}>
              <Sparkles size={14} aria-hidden="true" />
              <span>Điểm cần lưu ý khi trao đổi chuyên viên</span>
            </div>
            <ul className={styles.reportInsightsList}>
              {report.insights.map((item) => (
                <li key={item.id}>
                  <strong>{item.title}:</strong> {item.detail}
                </li>
              ))}
            </ul>
          </div>
        ) : null}

        <div className={styles.reportRawToggleWrap}>
          <button
            type="button"
            className={styles.reportRawToggleBtn}
            aria-expanded={showPlainText}
            onClick={() => setShowPlainText((prev) => !prev)}
          >
            <span className={styles.reportRawToggleTitle}>
              <FileText size={14} aria-hidden="true" />
              <span>Xem bản chữ thuần để dán Zalo / Tin nhắn</span>
            </span>
            <ChevronDown
              size={15}
              aria-hidden="true"
              className={styles.dayChevron}
              data-expanded={showPlainText ? 'true' : undefined}
            />
          </button>
          {showPlainText ? (
            <div
              className={styles.specialistPreview}
              role="region"
              aria-label="Nội dung tóm tắt gửi chuyên viên"
            >
              <pre className={styles.specialistPre}>{report.plainText}</pre>
            </div>
          ) : null}
        </div>
      </div>

      <div className={styles.reportModalFooter}>
        <button type="button" className={styles.reportBackBtn} onClick={onBack}>
          Quay lại
        </button>
        <button
          type="button"
          className={styles.reportCopyCta}
          data-copied={copied ? 'true' : undefined}
          onClick={onCopy}
        >
          {copied ? (
            <>
              <Check size={16} strokeWidth={3} aria-hidden="true" />
              <span>Đã sao chép gửi chuyên viên</span>
            </>
          ) : (
            <>
              <ClipboardCopy size={16} aria-hidden="true" />
              <span>Sao chép gửi chuyên viên</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}
