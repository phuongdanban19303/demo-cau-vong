import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { LEARNING_MATERIALS } from '@/features/solutions';
import { generateTimetable, sanitizeLegacyTimetableTasks } from '@/features/roadmap';
import { VIETNAMESE_AUDIO_MANIFEST } from '@/utils/vietnameseAudioManifest';
import { SOS_EMERGENCY_GUIDANCE, SOS_SAFE_STEPS, SosSafeModal } from './index';

describe('Safety & Unified SOS', () => {
  it('removes restraint exceptions, blanket wrapping, and judgmental phrases across materials, roadmap, and audio manifest', () => {
    const serializedMaterials = JSON.stringify(LEARNING_MATERIALS);
    expect(serializedMaterials).not.toMatch(/trừ khi trẻ tự làm đau/i);
    expect(serializedMaterials).not.toMatch(/cuộn bánh mì|cuộn nhẹ trẻ trong chăn|quấn chăn/i);
    expect(serializedMaterials).not.toMatch(/nhại lời vô nghĩa/i);

    const roadmapTasks = generateTimetable(['sensory', 'emotion-sleep'], '1m');
    expect(JSON.stringify(roadmapTasks)).not.toMatch(/cuộn chăn|quấn chăn/i);

    const audioKeys = Object.keys(VIETNAMESE_AUDIO_MANIFEST).join(' ');
    expect(audioKeys).not.toMatch(/cuộn bánh mì|cuộn nhẹ trẻ trong chăn/i);

    const legacyCleaned = sanitizeLegacyTimetableTasks([
      {
        id: 'w1-sensory-2',
        problemId: 'sensory',
        materialId: 'sol-sen-2',
        weekNumber: 1,
        dayIndex: 5,
        slot: 'evening',
        title: 'Cuộn chăn thư giãn cơ thể',
        goal: 'Giúp hệ thần kinh dịu xuống trước giờ đi ngủ.',
        durationMinutes: 10,
        completed: true,
      },
    ]);
    expect(JSON.stringify(legacyCleaned)).not.toMatch(/cuộn chăn|quấn/i);
    expect(legacyCleaned[0]?.completed).toBe(true);
  });

  it('shows emergency guidance, at most one custom note, no auto-audio, and only prompts ABC after Con đã an toàn', () => {
    const speakSpy = vi.fn();
    Object.defineProperty(window, 'speechSynthesis', {
      value: { speak: speakSpy, cancel: vi.fn() },
      configurable: true,
    });
    const onClose = vi.fn();
    const onOpenAbcLog = vi.fn();

    render(
      <SosSafeModal
        open
        customNote="Khi bịt tai, con thường thích người lớn lùi lại"
        onClose={onClose}
        onOpenAbcLog={onOpenAbcLog}
      />
    );

    expect(speakSpy).not.toHaveBeenCalled();
    expect(SOS_SAFE_STEPS.length).toBeGreaterThanOrEqual(4);
    expect(screen.getByText(SOS_EMERGENCY_GUIDANCE.phoneHint)).toBeInTheDocument();
    expect(
      screen.getByText(/Khi bịt tai, con thường thích người lớn lùi lại/i)
    ).toBeInTheDocument();

    // Before clicking Con đã an toàn, ABC invitation must not appear
    expect(screen.queryByRole('button', { name: /Ghi sự việc ABC/i })).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Con đã an toàn/i }));
    expect(screen.getByRole('button', { name: /Ghi sự việc ABC/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Bỏ qua/i })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Bỏ qua/i }));
    expect(onOpenAbcLog).not.toHaveBeenCalled();
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
