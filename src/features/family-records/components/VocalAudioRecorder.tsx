import { useEffect, useRef, useState } from 'react';
import { Mic, RotateCcw, Square, Trash2, Volume2 } from 'lucide-react';
import { Badge, Button } from '@/components/ui';

export interface VocalAudioRecorderProps {
  audioDataUrl?: string;
  durationSeconds?: number;
  onChange: (audioDataUrl?: string, durationSeconds?: number) => void;
}

const MAX_RECORDING_SECONDS = 30;

function formatElapsed(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

/**
 * Browser microphone recorder that captures short voice clips of the child
 * and converts them into a playable, persistent audio data URL without AI processing.
 */
export function VocalAudioRecorder({
  audioDataUrl,
  durationSeconds,
  onChange,
}: VocalAudioRecorderProps) {
  const [isRecording, setIsRecording] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<number | null>(null);
  const elapsedRef = useRef(0);

  const stopResources = () => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (streamRef.current) {
      for (const track of streamRef.current.getTracks()) {
        track.stop();
      }
      streamRef.current = null;
    }
    mediaRecorderRef.current = null;
  };

  useEffect(() => () => stopResources(), []);

  const handleStopRecording = () => {
    const recorder = mediaRecorderRef.current;
    if (recorder && recorder.state !== 'inactive') {
      recorder.stop();
    } else {
      stopResources();
      setIsRecording(false);
    }
  };

  const handleStartRecording = async () => {
    setErrorMessage(null);

    if (
      typeof navigator === 'undefined' ||
      !navigator.mediaDevices ||
      typeof navigator.mediaDevices.getUserMedia !== 'function' ||
      typeof window === 'undefined' ||
      typeof window.MediaRecorder !== 'function'
    ) {
      setErrorMessage(
        'Trình duyệt hiện chưa hỗ trợ ghi âm trực tiếp. Bố mẹ vẫn có thể ghi mô tả bằng chữ như bình thường.'
      );
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      chunksRef.current = [];
      elapsedRef.current = 0;
      setElapsedSeconds(0);

      const recorder = new window.MediaRecorder(stream);
      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (event: BlobEvent) => {
        if (event.data && event.data.size > 0) {
          chunksRef.current.push(event.data);
        }
      };

      recorder.onstop = () => {
        const duration = Math.max(1, elapsedRef.current);
        const blobType = recorder.mimeType || 'audio/webm';
        const blob = new Blob(chunksRef.current, { type: blobType });
        stopResources();
        setIsRecording(false);

        if (blob.size === 0) {
          setErrorMessage('Chưa thu được âm thanh. Bố mẹ thử nói gần micro hơn nhé.');
          return;
        }

        const reader = new FileReader();
        reader.onloadend = () => {
          if (typeof reader.result === 'string') {
            onChange(reader.result, duration);
          } else {
            setErrorMessage('Không thể chuyển đổi bản ghi sang audio.');
          }
        };
        reader.onerror = () => {
          setErrorMessage('Không thể đọc dữ liệu âm thanh vừa ghi.');
        };
        reader.readAsDataURL(blob);
      };

      recorder.start();
      setIsRecording(true);

      timerRef.current = window.setInterval(() => {
        elapsedRef.current += 1;
        setElapsedSeconds(elapsedRef.current);
        if (elapsedRef.current >= MAX_RECORDING_SECONDS) {
          handleStopRecording();
        }
      }, 1000);
    } catch {
      stopResources();
      setIsRecording(false);
      setErrorMessage(
        'Chưa mở được micro (vui lòng cấp quyền micro cho trình duyệt). Bố mẹ vẫn có thể ghi mô tả bằng chữ.'
      );
    }
  };

  return (
    <div className="vocal-recorder-box">
      <div className="vocal-recorder-head">
        <div>
          <span className="activity-log-field__label">Ghi âm giọng con &amp; phát lại (audio)</span>
          <p style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
            Ghi trực tiếp âm hoặc lời con nói (tối đa {MAX_RECORDING_SECONDS} giây) để nghe lại
            ngay.
          </p>
        </div>

        <div className="vocal-recorder-actions">
          {isRecording ? (
            <Button variant="danger" onClick={handleStopRecording}>
              <Square size={14} aria-hidden="true" />
              Dừng ghi âm
            </Button>
          ) : (
            <Button variant="secondary" onClick={() => void handleStartRecording()}>
              {audioDataUrl ? (
                <>
                  <RotateCcw size={14} aria-hidden="true" />
                  Ghi âm lại
                </>
              ) : (
                <>
                  <Mic size={14} aria-hidden="true" />
                  Ghi âm con nói
                </>
              )}
            </Button>
          )}
          {audioDataUrl && !isRecording ? (
            <Button variant="secondary" onClick={() => onChange(undefined, undefined)}>
              <Trash2 size={14} aria-hidden="true" />
              Xóa audio
            </Button>
          ) : null}
        </div>
      </div>

      {isRecording ? (
        <div className="vocal-recorder-status" role="status">
          <Badge tone="danger">
            Đang ghi âm: {formatElapsed(elapsedSeconds)} / {formatElapsed(MAX_RECORDING_SECONDS)}
          </Badge>
          <span>Nói hoặc giữ điện thoại gần con rồi bấm “Dừng ghi âm”.</span>
        </div>
      ) : null}

      {errorMessage ? (
        <p className="vocal-recorder-error" role="alert">
          {errorMessage}
        </p>
      ) : null}

      {audioDataUrl && !isRecording ? (
        <div className="vocal-audio-player-box">
          <span className="vocal-audio-player-label">
            <Volume2 size={14} aria-hidden="true" />
            Bản ghi âm đã chuyển sang audio
            {durationSeconds ? ` (${durationSeconds} giây)` : ''}
          </span>
          <audio
            controls
            preload="metadata"
            src={audioDataUrl}
            aria-label="Nghe lại bản ghi âm vừa thu"
          />
        </div>
      ) : null}
    </div>
  );
}
