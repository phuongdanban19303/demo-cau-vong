import { useEffect, useState, type KeyboardEvent, type MouseEvent } from 'react';
import { AnimatePresence, motion, MotionConfig, type PanInfo } from 'framer-motion';
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Clock,
  Hammer,
  Lightbulb,
  Scissors,
  Sparkles,
} from 'lucide-react';
import { Badge, Button, Modal, PlayfulSticker } from '@/components/ui';
import {
  HANDMADE_CRAFT_TOOLS,
  HANDMADE_TOOLS_COVER_IMAGE,
} from '@/features/home/data/handmadeToolsBook.data';
import styles from '@/features/home/components/CraftToolsFlipBookDialog.module.css';

export interface CraftToolsFlipBookDialogProps {
  isOpen: boolean;
  onClose: () => void;
}

const TOTAL_PAGES = HANDMADE_CRAFT_TOOLS.length;

export function CraftToolsFlipBookDialog({ isOpen, onClose }: CraftToolsFlipBookDialogProps) {
  const [pageIndex, setPageIndex] = useState(0);
  const [flipDirection, setFlipDirection] = useState<1 | -1>(1);
  const [flipNonce, setFlipNonce] = useState(0);

  useEffect(() => {
    if (isOpen) {
      setPageIndex(0);
      setFlipDirection(1);
      setFlipNonce(0);
    }
  }, [isOpen]);

  const currentCraft = pageIndex > 0 ? HANDMADE_CRAFT_TOOLS[pageIndex - 1] : null;

  const goToPage = (targetPage: number) => {
    const clamped = Math.max(0, Math.min(TOTAL_PAGES, targetPage));
    if (clamped === pageIndex) return;
    setFlipDirection(clamped > pageIndex ? 1 : -1);
    setPageIndex(clamped);
    setFlipNonce((prev) => prev + 1);
  };

  const handleNext = () => {
    if (pageIndex < TOTAL_PAGES) {
      goToPage(pageIndex + 1);
    }
  };

  const handlePrev = () => {
    if (pageIndex > 0) {
      goToPage(pageIndex - 1);
    }
  };

  const handlePageSurfaceClick = (event: MouseEvent<HTMLElement>) => {
    const target = event.target as HTMLElement;
    if (target.closest('button, a, [role="button"], img')) return;

    const bounds = event.currentTarget.getBoundingClientRect();
    const clickX = event.clientX - bounds.left;
    if (bounds.width > 0 && clickX < bounds.width * 0.25 && pageIndex > 0) {
      handlePrev();
      return;
    }
    if (pageIndex < TOTAL_PAGES) {
      handleNext();
    }
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      handleNext();
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      handlePrev();
    }
  };

  const handleDragEnd = (_event: unknown, info: PanInfo) => {
    if (info.offset.x < -48) {
      handleNext();
    } else if (info.offset.x > 48) {
      handlePrev();
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      title="Dụng cụ học tập handmade"
      variant="sheet"
      className={styles.modal}
      onClose={onClose}
    >
      <MotionConfig reducedMotion="user">
        <div className={styles.wrapper}>
          <div className={styles.topBar}>
            <p className={styles.intro}>
              Di chuột góc trang hoặc chạm nhẹ để lật xem cách làm từng bước.
            </p>
            <Badge tone="info" className={styles.statusBadge}>
              <Scissors size={13} aria-hidden="true" />
              {pageIndex === 0 ? 'Bìa sách' : 'Hướng dẫn làm đồ'}
            </Badge>
          </div>

          <div
            className={styles.bookStage}
            tabIndex={0}
            aria-label="Sách lật trang hướng dẫn làm dụng cụ học tập handmade"
            onKeyDown={handleKeyDown}
          >
            <div className={styles.bookCase}>
              <div className={styles.bookPaperStack}>
                <div className={styles.bookSpine} aria-hidden="true" />

                <AnimatePresence initial={false}>
                  {flipNonce > 0 ? (
                    <motion.div
                      key={`shadow-${flipNonce}`}
                      aria-hidden="true"
                      className={styles.spineShadowSweep}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: [0, 0.58, 0] }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.85, times: [0, 0.38, 1], ease: 'easeInOut' }}
                    />
                  ) : null}
                </AnimatePresence>

                <AnimatePresence initial={false}>
                  {flipNonce > 0 ? (
                    <motion.div
                      key={`leaf-${flipNonce}`}
                      aria-hidden="true"
                      className={styles.flippingLeaf}
                      initial={{
                        scaleX: flipDirection > 0 ? 1 : 0,
                        opacity: 0.96,
                        transformOrigin: 'left center',
                      }}
                      animate={{
                        scaleX: flipDirection > 0 ? 0 : 1,
                        opacity: [0.96, 0.94, 0],
                        transformOrigin: 'left center',
                      }}
                      exit={{ opacity: 0 }}
                      transition={{
                        duration: 0.85,
                        times: [0, 0.74, 1],
                        ease: [0.22, 0.82, 0.32, 1],
                      }}
                    >
                      <div className={styles.flippingLeafLines}>
                        <div className={styles.flippingLeafLine} />
                        <div
                          className={`${styles.flippingLeafLine} ${styles.flippingLeafLineShort}`}
                        />
                        <div className={styles.flippingLeafLine} />
                        <div
                          className={`${styles.flippingLeafLine} ${styles.flippingLeafLineShort}`}
                        />
                      </div>
                    </motion.div>
                  ) : null}
                </AnimatePresence>

                <AnimatePresence initial={false}>
                  {flipNonce > 0 ? (
                    <motion.div
                      key={`curl-${flipNonce}`}
                      aria-hidden="true"
                      className={styles.flippingCurlBand}
                      initial={{
                        left: flipDirection > 0 ? '88%' : '-8%',
                        rotate: flipDirection > 0 ? -4 : 4,
                        opacity: 0.94,
                      }}
                      animate={{
                        left: flipDirection > 0 ? '-14%' : '96%',
                        rotate: flipDirection > 0 ? -1.5 : 1.5,
                        opacity: [0.94, 1, 0],
                      }}
                      exit={{ opacity: 0 }}
                      transition={{
                        duration: 0.85,
                        times: [0, 0.76, 1],
                        ease: [0.22, 0.82, 0.32, 1],
                      }}
                    />
                  ) : null}
                </AnimatePresence>

                <motion.article
                  key={pageIndex}
                  className={styles.bookPage}
                  data-accent={currentCraft?.accent ?? 'peach'}
                  drag="x"
                  dragConstraints={{ left: 0, right: 0 }}
                  dragElastic={0.08}
                  onDragEnd={handleDragEnd}
                  onClick={handlePageSurfaceClick}
                  initial={{ opacity: 0.74 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.45, ease: 'easeOut' }}
                >
                  {pageIndex === 0 ? (
                    <>
                      <div className={styles.coverHero}>
                        <img
                          src={HANDMADE_TOOLS_COVER_IMAGE}
                          alt="Các dụng cụ học tập handmade trên bàn gỗ"
                          className={styles.coverArt}
                        />
                        <div className={styles.coverMeta}>
                          <Badge tone="warning" className={styles.coverBadge}>
                            <Sparkles size={12} aria-hidden="true" /> {TOTAL_PAGES} món handmade
                          </Badge>
                          <h3 className={styles.coverTitle}>Tự làm đồ học tập cùng con</h3>
                          <p className={styles.coverDesc}>
                            Vật liệu dễ tìm tại nhà kèm ảnh thực tế từng bước cho bố mẹ.
                          </p>
                          <Button
                            type="button"
                            className={styles.coverOpenBtn}
                            onClick={() => goToPage(1)}
                          >
                            <BookOpen size={15} aria-hidden="true" />
                            Mở món đầu tiên
                          </Button>
                        </div>
                      </div>

                      <div className={styles.tocHeading}>
                        <span>Mục lục · Chọn món để xem các bước</span>
                        <PlayfulSticker name="star" size={22} />
                      </div>

                      <div className={styles.tocList}>
                        {HANDMADE_CRAFT_TOOLS.map((craft) => (
                          <button
                            key={craft.id}
                            type="button"
                            className={styles.tocButton}
                            onClick={() => goToPage(craft.pageNumber)}
                          >
                            <span className={styles.tocNumber}>{craft.pageNumber}</span>
                            <span className={styles.tocTextWrap}>
                              <span className={styles.tocTitle}>{craft.title}</span>
                              <span className={styles.tocMeta}>
                                {craft.shortLabel} · {craft.duration}
                              </span>
                            </span>
                            <ChevronRight
                              size={15}
                              className={styles.tocArrow}
                              aria-hidden="true"
                            />
                          </button>
                        ))}
                      </div>
                    </>
                  ) : (
                    currentCraft && (
                      <>
                        <div className={styles.pageTopBar}>
                          <div className={styles.pageCounterGroup}>
                            <Badge tone="info">
                              Trang {currentCraft.pageNumber}/{TOTAL_PAGES}
                            </Badge>
                            <Badge tone="neutral">{currentCraft.shortLabel}</Badge>
                            <Badge tone="warning">
                              <Clock size={11} aria-hidden="true" /> {currentCraft.duration}
                            </Badge>
                          </div>
                          <button
                            type="button"
                            className={styles.backCoverBtn}
                            onClick={() => goToPage(0)}
                          >
                            Về bìa
                          </button>
                        </div>

                        <div className={styles.craftHeader}>
                          <h3 className={styles.craftTitle}>{currentCraft.title}</h3>
                          <p className={styles.craftGoal}>{currentCraft.goal}</p>
                        </div>

                        <div className={styles.heroPhotoWrap}>
                          <img
                            src={currentCraft.heroImage}
                            alt={currentCraft.heroImageAlt}
                            className={styles.heroPhoto}
                          />
                        </div>

                        <div className={styles.materialsBox}>
                          <div className={styles.materialsTitle}>
                            <Hammer size={13} aria-hidden="true" />
                            <span>Vật liệu:</span>
                          </div>
                          <div className={styles.materialsChips}>
                            {currentCraft.materials.map((item) => (
                              <span key={item} className={styles.materialChip}>
                                {item}
                              </span>
                            ))}
                          </div>
                        </div>

                        <div className={styles.stepsList}>
                          {currentCraft.steps.map((step) => (
                            <div key={step.stepNumber} className={styles.stepCardCompact}>
                              <div className={styles.stepBody}>
                                <div className={styles.stepHeading}>
                                  <span className={styles.stepBadge}>Bước {step.stepNumber}</span>
                                  <strong>{step.title}</strong>
                                </div>
                                <p>{step.detail}</p>
                              </div>
                            </div>
                          ))}
                        </div>

                        <div className={styles.tipBox}>
                          <Lightbulb size={15} aria-hidden="true" />
                          <span>
                            <strong>Mẹo cùng con:</strong> {currentCraft.parentTip}
                          </span>
                        </div>
                      </>
                    )
                  )}
                  <div className={styles.cornerCurl} aria-hidden="true">
                    <span className={styles.cornerCurlLabel}>Lật ›</span>
                  </div>
                </motion.article>
              </div>
            </div>
          </div>

          <div className={styles.controlsBar}>
            <Button
              type="button"
              variant="secondary"
              className={styles.navBtnPrev}
              disabled={pageIndex === 0}
              onClick={handlePrev}
            >
              <ChevronLeft size={16} aria-hidden="true" /> Trang trước
            </Button>

            <div className={styles.pageDots} aria-label="Chọn trang dụng cụ">
              <button
                type="button"
                className={styles.pageDot}
                aria-current={pageIndex === 0 ? 'page' : undefined}
                onClick={() => goToPage(0)}
              >
                Bìa
              </button>
              {HANDMADE_CRAFT_TOOLS.map((craft) => (
                <button
                  key={craft.id}
                  type="button"
                  className={styles.pageDot}
                  aria-label={`Trang ${craft.pageNumber}`}
                  aria-current={pageIndex === craft.pageNumber ? 'page' : undefined}
                  onClick={() => goToPage(craft.pageNumber)}
                >
                  {craft.pageNumber}
                </button>
              ))}
            </div>

            <Button
              type="button"
              variant="primary"
              className={styles.navBtnNext}
              disabled={pageIndex === TOTAL_PAGES}
              onClick={handleNext}
            >
              Trang sau <ChevronRight size={16} aria-hidden="true" />
            </Button>
          </div>
        </div>
      </MotionConfig>
    </Modal>
  );
}
