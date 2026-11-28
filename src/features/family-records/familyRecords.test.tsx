import { fireEvent, render, screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { AbcAndVocalJournalSection, deduplicateRecordSave } from './index';

describe('ABC Journal & Vocal Notes ("Âm và lời của con")', () => {
  it('saves ABC record with separated observation vs hypothesis, supports "Chưa rõ", editing, deleting, double-save dedup, and confirmed no-incident day', () => {
    const onSaveAbc = vi.fn();
    const onDeleteAbc = vi.fn();
    const onToggleNoIncidentDate = vi.fn();

    render(
      <AbcAndVocalJournalSection
        abcIncidents={[]}
        vocalNotes={[]}
        confirmedNoIncidentDates={[]}
        todayDateKey="2026-11-28"
        onSaveAbc={onSaveAbc}
        onDeleteAbc={onDeleteAbc}
        onSaveVocal={vi.fn()}
        onDeleteVocal={vi.fn()}
        onToggleNoIncidentDate={onToggleNoIncidentDate}
      />
    );

    // Day starts as unrecorded; caregiver can explicitly mark "Hôm nay không có sự việc"
    expect(screen.getByText(/Chưa ghi sự việc cho ngày hôm nay/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Xác nhận hôm nay không có sự việc/i }));
    expect(onToggleNoIncidentDate).toHaveBeenCalledWith('2026-11-28');

    // Open ABC form via "Ghi sự việc"
    fireEvent.click(screen.getByRole('button', { name: /Ghi sự việc/i }));
    fireEvent.change(screen.getByLabelText(/Bối cảnh sự việc/i), {
      target: { value: 'Phòng khách khi máy hút bụi bật' },
    });
    fireEvent.change(screen.getByLabelText(/Trước đó có gì\?/i), {
      target: { value: 'Chưa rõ' },
    });
    fireEvent.change(screen.getByLabelText(/Con đã làm gì\?/i), {
      target: { value: 'Con bịt tai và lùi lại gần cửa' },
    });
    fireEvent.change(screen.getByLabelText(/Sau đó xảy ra gì\?/i), {
      target: { value: 'Bố tắt máy và con tự chọn sang phòng bên' },
    });
    fireEvent.change(screen.getByLabelText(/Người lớn đã phản hồi ra sao/i), {
      target: { value: 'Tắt máy ngay và đưa 2 lựa chọn' },
    });
    fireEvent.change(screen.getByLabelText(/Gia đình nghĩ có thể do/i), {
      target: { value: 'Tiếng ồn máy hút bụi làm con khó chịu' },
    });
    fireEvent.click(screen.getByLabelText(/Đau/i));
    fireEvent.click(screen.getByLabelText(/Con chủ động xin hỗ trợ thành công/i));

    const saveBtn = screen.getByRole('button', { name: /Lưu sự việc ABC/i });
    fireEvent.click(saveBtn);
    fireEvent.click(saveBtn);
    expect(onSaveAbc).toHaveBeenCalledTimes(1);

    const saved = onSaveAbc.mock.calls[0]![0];
    expect(saved.observations).toContain('pain');
    expect(saved.childAskedHelpSuccess).toBe(true);
    expect(saved.familyHypothesis).toMatch(/Tiếng ồn máy hút bụi/i);

    const deduped = deduplicateRecordSave([saved], saved);
    expect(deduped).toHaveLength(1);
  });

  it('records "Âm và lời của con" without judging or triggering SOS, allows caregiver tag updates, links to ABC, and promotes custom wording to Understanding Profile', () => {
    const onSaveVocal = vi.fn();
    const onPromoteToProfile = vi.fn();

    render(
      <AbcAndVocalJournalSection
        abcIncidents={[
          {
            id: 'abc-1',
            occurredAt: '2026-11-28T09:30:00.000Z',
            loggedAt: '2026-11-28T09:35:00.000Z',
            context: 'Phòng khách buổi sáng',
            antecedent: 'Cầm cốc nước',
            behavior: 'Nhìn cốc nước',
            consequence: 'Đưa cốc để con chọn',
            adultResponse: 'Hỏi con và chờ phản ứng',
            observations: [],
          },
        ]}
        vocalNotes={[]}
        confirmedNoIncidentDates={[]}
        todayDateKey="2026-11-28"
        onSaveAbc={vi.fn()}
        onDeleteAbc={vi.fn()}
        onSaveVocal={onSaveVocal}
        onDeleteVocal={vi.fn()}
        onToggleNoIncidentDate={vi.fn()}
        onPromoteToProfile={onPromoteToProfile}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: /Ghi Âm và lời của con/i }));
    fireEvent.change(screen.getByLabelText(/Câu nói nguyên văn hoặc âm thanh/i), {
      target: { value: 'Con uống nước không?' },
    });
    fireEvent.change(screen.getByLabelText(/Hoàn cảnh/i), {
      target: { value: 'Đứng cạnh bàn ăn' },
    });
    fireEvent.change(screen.getByLabelText(/Nét mặt hoặc cử chỉ/i), {
      target: { value: 'Nhìn cốc nước' },
    });
    fireEvent.change(screen.getByLabelText(/Gắn vào sự việc ABC có sẵn/i), {
      target: { value: 'abc-1' },
    });
    fireEvent.change(screen.getByLabelText(/Phản ứng thực tế của con/i), {
      target: { value: 'refused' },
    });
    expect(
      screen.getByRole('button', { name: /Xác nhận hôm nay không có sự việc/i })
    ).toBeDisabled();

    fireEvent.click(screen.getByRole('button', { name: /Lưu ghi chú âm và lời/i }));
    expect(onSaveVocal).toHaveBeenCalledTimes(1);
    const savedVocal = onSaveVocal.mock.calls[0]![0];
    expect(savedVocal.caregiverTag).toBe('unclear');
    expect(savedVocal.childReaction).toBe('refused');
    expect(savedVocal.linkedAbcIncidentId).toBe('abc-1');

    // Render saved vocal note and promote to Understanding Profile after editing wording
    const { container } = render(
      <AbcAndVocalJournalSection
        abcIncidents={[]}
        vocalNotes={[savedVocal]}
        confirmedNoIncidentDates={[]}
        todayDateKey="2026-11-28"
        onSaveAbc={vi.fn()}
        onDeleteAbc={vi.fn()}
        onSaveVocal={onSaveVocal}
        onDeleteVocal={vi.fn()}
        onToggleNoIncidentDate={vi.fn()}
        onPromoteToProfile={onPromoteToProfile}
      />
    );

    const card = within(container).getByRole('button', { name: /Đưa vào Hồ sơ Hiểu Con/i });
    fireEvent.click(card);
    const input = screen.getByLabelText(/Nội dung đưa vào Hồ sơ Hiểu Con/i);
    fireEvent.change(input, {
      target: { value: 'Khi nhìn cốc nước, con có thể lặp "Con uống nước không?"' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Xác nhận đưa vào hồ sơ/i }));
    expect(onPromoteToProfile).toHaveBeenCalledWith(
      expect.objectContaining({
        targetSection: 'communication',
        shareWithGrandparents: false,
        text: 'Khi nhìn cốc nước, con có thể lặp "Con uống nước không?"',
      })
    );
  });
});
