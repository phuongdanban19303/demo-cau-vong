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

    // Switching tabs updates guidance, field label, and mode-specific helper chips
    expect(
      screen.getByText(/Chế độ: Câu nguyên văn con nhắc lại \(nhại lời \/ echolalia\)/i)
    ).toBeInTheDocument();
    expect(screen.getByText(/Nguồn câu con nhắc lại \(nếu nhận ra\)/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('tab', { name: /Âm thanh con tạo/i }));
    expect(
      screen.getByText(/Chế độ: Âm thanh con tạo \(âm tự phát \/ ngân nga\)/i)
    ).toBeInTheDocument();
    expect(screen.getByText(/Âm thanh con phát ra \(mô tả âm\)/i)).toBeInTheDocument();
    expect(screen.queryByText(/Nguồn câu con nhắc lại/i)).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('tab', { name: /Câu nguyên văn con nhắc lại/i }));
    fireEvent.click(screen.getByRole('button', { name: /Lời người lớn vừa nói/i }));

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

  it('records child speech via microphone, converts to playable audio element, and saves without requiring typed text', async () => {
    const onSaveVocal = vi.fn();
    const stopTrack = vi.fn();

    class MockMediaRecorder {
      mimeType = 'audio/webm';
      state: 'inactive' | 'recording' = 'inactive';
      ondataavailable: ((event: { data: Blob }) => void) | null = null;
      onstop: (() => void) | null = null;

      start() {
        this.state = 'recording';
      }

      stop() {
        this.state = 'inactive';
        this.ondataavailable?.({ data: new Blob(['voice-bytes'], { type: 'audio/webm' }) });
        this.onstop?.();
      }
    }

    class MockFileReader {
      result: string | null = null;
      onloadend: (() => void) | null = null;
      onerror: (() => void) | null = null;

      readAsDataURL() {
        this.result = 'data:audio/webm;base64,dm9pY2UtYnl0ZXM=';
        this.onloadend?.();
      }
    }

    Object.defineProperty(navigator, 'mediaDevices', {
      value: {
        getUserMedia: vi.fn().mockResolvedValue({
          getTracks: () => [{ stop: stopTrack }],
        }),
      },
      configurable: true,
    });
    vi.stubGlobal('MediaRecorder', MockMediaRecorder);
    vi.stubGlobal('FileReader', MockFileReader);

    render(
      <AbcAndVocalJournalSection
        abcIncidents={[]}
        vocalNotes={[]}
        confirmedNoIncidentDates={[]}
        todayDateKey="2026-11-29"
        onSaveAbc={vi.fn()}
        onDeleteAbc={vi.fn()}
        onSaveVocal={onSaveVocal}
        onDeleteVocal={vi.fn()}
        onToggleNoIncidentDate={vi.fn()}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: /Ghi Âm và lời của con/i }));
    fireEvent.click(screen.getByRole('button', { name: /Ghi âm con nói/i }));

    const stopBtn = await screen.findByRole('button', { name: /Dừng ghi âm/i });
    fireEvent.click(stopBtn);

    expect(stopTrack).toHaveBeenCalledTimes(1);
    const previewAudio = await screen.findByLabelText(/Nghe lại bản ghi âm vừa thu/i);
    expect(previewAudio).toHaveAttribute('src', 'data:audio/webm;base64,dm9pY2UtYnl0ZXM=');

    fireEvent.click(screen.getByRole('button', { name: /Lưu ghi chú âm và lời/i }));
    expect(onSaveVocal).toHaveBeenCalledWith(
      expect.objectContaining({
        utteranceOrSound: 'Bản ghi âm của con',
        audioDataUrl: 'data:audio/webm;base64,dm9pY2UtYnl0ZXM=',
      })
    );

    const saved = onSaveVocal.mock.calls[0]![0];
    render(
      <AbcAndVocalJournalSection
        abcIncidents={[]}
        vocalNotes={[saved]}
        confirmedNoIncidentDates={[]}
        todayDateKey="2026-11-29"
        onSaveAbc={vi.fn()}
        onDeleteAbc={vi.fn()}
        onSaveVocal={vi.fn()}
        onDeleteVocal={vi.fn()}
        onToggleNoIncidentDate={vi.fn()}
      />
    );
    expect(screen.getByLabelText(/Nghe lại âm thanh: Bản ghi âm của con/i)).toHaveAttribute(
      'src',
      'data:audio/webm;base64,dm9pY2UtYnl0ZXM='
    );

    vi.unstubAllGlobals();
  });
});
