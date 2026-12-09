import { useCallback, useEffect, useRef, useState } from 'react';
import { Play } from 'lucide-react';
import { HOME_ILLUSTRATIONS } from '@/assets/illustrations';
import { Modal } from '@/components/ui';
import styles from '@/features/home/components/AutismVideoDialog.module.css';

export interface AutismVideoDialogProps {
  isOpen: boolean;
  onClose: () => void;
}

const AUTISM_VIDEO_SRC = `${import.meta.env.BASE_URL}videos/hieu-dung-ve-pho-tu-ky.mp4`;

export function AutismVideoDialog({ isOpen, onClose }: AutismVideoDialogProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [hasStarted, setHasStarted] = useState(false);

  const stopPlayback = useCallback(() => {
    const video = videoRef.current;
    if (!video) {
      return;
    }
    video.pause();
    try {
      video.currentTime = 0;
    } catch {
      // Ignore seeking before media metadata loads
    }
  }, []);

  useEffect(() => {
    if (!isOpen) {
      stopPlayback();
      setHasStarted(false);
    }
    return () => {
      stopPlayback();
    };
  }, [isOpen, stopPlayback]);

  const handleClose = useCallback(() => {
    stopPlayback();
    setHasStarted(false);
    onClose();
  }, [onClose, stopPlayback]);

  const handleStartPlayback = useCallback(() => {
    const video = videoRef.current;
    if (!video) {
      return;
    }
    setHasStarted(true);
    const playPromise = video.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => {
        setHasStarted(false);
      });
    }
  }, []);

  return (
    <Modal
      isOpen={isOpen}
      title="Video: Hiểu đúng về phổ tự kỷ"
      variant="center"
      className={styles.modal}
      onClose={handleClose}
    >
      <div className={styles.body}>
        <div className={styles.playerFrame}>
          <video
            ref={videoRef}
            className={styles.video}
            src={AUTISM_VIDEO_SRC}
            poster={HOME_ILLUSTRATIONS.autismVideoCover}
            controls
            playsInline
            preload="metadata"
            aria-label="Video Hiểu đúng về phổ tự kỷ"
            onPlay={() => setHasStarted(true)}
            onEnded={() => setHasStarted(false)}
          />
          {!hasStarted ? (
            <div className={styles.playOverlay}>
              <button
                type="button"
                className={styles.playOverlayButton}
                aria-label="Phát video Hiểu đúng về phổ tự kỷ"
                onClick={handleStartPlayback}
              >
                <span className={styles.playOverlayCircle} aria-hidden="true">
                  <Play size={22} fill="currentColor" />
                </span>
                <span>Phát video</span>
              </button>
            </div>
          ) : null}
        </div>
        <p className={styles.caption}>
          Video ngắn giúp bố mẹ hiểu đúng về phổ tự kỷ và cách đồng hành dịu nhẹ cùng con.
        </p>
      </div>
    </Modal>
  );
}
