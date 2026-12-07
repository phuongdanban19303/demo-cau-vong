import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type MouseEvent,
} from 'react';
import { AnimatePresence, motion, MotionConfig, type PanInfo } from 'framer-motion';
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  FileText,
  Sparkles,
} from 'lucide-react';
import { Badge, Button, Modal, PlayfulSticker } from '@/components/ui';
import {
  AUTISM_GUIDE_CHAPTERS,
  AUTISM_GUIDE_COVER_IMAGE,
  AUTISM_GUIDE_REFERENCES,
} from '@/features/home/data/autismGuideBook.data';
import styles from '@/features/home/components/AutismFlipBookDialog.module.css';

export interface AutismFlipBookDialogProps {
  isOpen: boolean;
  onClose: () => void;
}

const TOTAL_PAGES = AUTISM_GUIDE_CHAPTERS.length;

function getReferenceTone(badge: 'PDF' | 'Khoa học') {
  if (badge === 'PDF') return 'info' as const;
  return 'success' as const;
}

export function AutismFlipBookDialog({ isOpen, onClose }: AutismFlipBookDialogProps) {
  const [pageIndex, setPageIndex] = useState(0);
  const [flipDirection, setFlipDirection] = useState<1 | -1>(1);
  const [flipNonce, setFlipNonce] = useState(0);
  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen) {
      setPageIndex(0);
      setFlipDirection(1);
      setFlipNonce(0);
    }
  }, [isOpen]);

  useLayoutEffect(() => {
    const modalBody = wrapperRef.current?.closest<HTMLElement>('.ui-modal__body');
    if (modalBody) modalBody.scrollTop = 0;
  }, [pageIndex]);

  const currentChapter = pageIndex > 0 ? AUTISM_GUIDE_CHAPTERS[pageIndex - 1] : null;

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
    if (target.closest('button, a, [role="button"]')) return;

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
      title="Hiểu đúng về phổ tự kỷ"
      variant="sheet"
      className={styles.modal}
      onClose={onClose}
    >
      <MotionConfig reducedMotion="user">
        <div ref={wrapperRef} className={styles.wrapper}>
          <div className={styles.topBar}>
            <p className={styles.intro}>Di chuột hoặc chạm vào trang sách để mở và lật trang.</p>
            <Badge tone="info" className={styles.statusBadge}>
              <BookOpen size={13} aria-hidden="true" />
              {pageIndex === 0 ? 'Bìa sách' : 'Đang đọc cẩm nang'}
            </Badge>
          </div>

          <div
            className={styles.bookStage}
            tabIndex={0}
            aria-label="Cẩm nang lật trang Hiểu đúng về phổ tự kỷ"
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
                      animate={{ opacity: [0, 0.65, 0] }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.58, times: [0, 0.35, 1], ease: 'easeInOut' }}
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
                        duration: 0.58,
                        times: [0, 0.72, 1],
                        ease: [0.25, 0.85, 0.35, 1],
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
                        opacity: 0.95,
                      }}
                      animate={{
                        left: flipDirection > 0 ? '-14%' : '96%',
                        rotate: flipDirection > 0 ? -1.5 : 1.5,
                        opacity: [0.95, 1, 0],
                      }}
                      exit={{ opacity: 0 }}
                      transition={{
                        duration: 0.58,
                        times: [0, 0.75, 1],
                        ease: [0.25, 0.85, 0.35, 1],
                      }}
                    />
                  ) : null}
                </AnimatePresence>

                <motion.article
                  key={pageIndex}
                  className={styles.bookPage}
                  data-accent={currentChapter?.accent ?? 'sky'}
                  drag="x"
                  dragConstraints={{ left: 0, right: 0 }}
                  dragElastic={0.08}
                  onDragEnd={handleDragEnd}
                  onClick={handlePageSurfaceClick}
                  initial={{ opacity: 0.78 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.32, ease: 'easeOut' }}
                >
                  {pageIndex === 0 ? (
                    <>
                      <div className={styles.coverHero}>
                        <img
                          src={AUTISM_GUIDE_COVER_IMAGE}
                          alt="Minh họa gia đình đồng hành cùng con"
                          className={styles.coverArt}
                        />
                        <div className={styles.coverMeta}>
                          <Badge tone="success" className={styles.coverBadge}>
                            <Sparkles size={12} aria-hidden="true" /> {TOTAL_PAGES} chương ngắn
                          </Badge>
                          <h3 className={styles.coverTitle}>Cẩm nang đồng hành cùng con</h3>
                          <p className={styles.coverDesc}>
                            Góc nhìn thực tế và ví dụ hằng ngày theo Bộ Y tế, OHSU &amp; CDC.
                          </p>
                          <Button
                            type="button"
                            className={styles.coverOpenBtn}
                            onClick={() => goToPage(1)}
                          >
                            Mở trang đầu tiên
                          </Button>
                        </div>
                      </div>

                      <div className={styles.tocHeading}>
                        <span>Mục lục · Chạm chương để mở trang</span>
                        <PlayfulSticker name="rainbow" size={22} />
                      </div>

                      <div className={styles.tocList}>
                        {AUTISM_GUIDE_CHAPTERS.map((chapter) => (
                          <button
                            key={chapter.id}
                            type="button"
                            className={styles.tocButton}
                            onClick={() => goToPage(chapter.pageNumber)}
                          >
                            <span className={styles.tocNumber}>{chapter.pageNumber}</span>
                            <span className={styles.tocTitle}>{chapter.title}</span>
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
                    currentChapter && (
                      <>
                        <div className={styles.pageTopBar}>
                          <div className={styles.pageCounterGroup}>
                            <Badge tone="info">
                              Trang {currentChapter.pageNumber}/{TOTAL_PAGES}
                            </Badge>
                            <Badge tone="neutral">{currentChapter.shortLabel}</Badge>
                          </div>
                          <button
                            type="button"
                            className={styles.backCoverBtn}
                            onClick={() => goToPage(0)}
                          >
                            Về bìa
                          </button>
                        </div>

                        <div className={styles.chapterHeader}>
                          <img
                            src={currentChapter.illustration}
                            alt={currentChapter.title}
                            className={styles.chapterArt}
                          />
                          <div>
                            <h3 className={styles.chapterTitle}>{currentChapter.title}</h3>
                            {pageIndex < TOTAL_PAGES && (
                              <p className={styles.chapterTapHint}>
                                Chạm trang hoặc nhấn “Trang sau” để lật tiếp
                              </p>
                            )}
                          </div>
                        </div>

                        <div className={styles.pageBody}>
                          {currentChapter.milestones && (
                            <ul className={styles.milestoneList} aria-label="Mốc tuổi cần quan sát">
                              {currentChapter.milestones.map(({ age, observation }) => (
                                <li key={age} className={styles.paragraph}>
                                  <strong>{age}</strong>
                                  <span>{observation}</span>
                                </li>
                              ))}
                            </ul>
                          )}
                          {currentChapter.methods && (
                            <ul
                              className={styles.methodList}
                              aria-label="Phương pháp giáo dục được công nhận"
                            >
                              {currentChapter.methods.map((method) => (
                                <li key={method.name} className={styles.methodItem}>
                                  <div className={styles.methodHead}>
                                    <strong>{method.name}</strong>
                                    <span className={styles.methodSource}>{method.source}</span>
                                  </div>
                                  <p className={styles.paragraph}>{method.focus}</p>
                                </li>
                              ))}
                            </ul>
                          )}
                          {currentChapter.paragraphs.map((text, index) => (
                            <p key={index} className={styles.paragraph}>
                              {text}
                            </p>
                          ))}
                          {currentChapter.nextStep && (
                            <p className={styles.example}>
                              <strong>Bố mẹ nên làm gì?</strong> {currentChapter.nextStep}
                            </p>
                          )}
                          <p className={styles.example}>
                            <strong>Ví dụ thực tế:</strong> {currentChapter.example}
                          </p>
                        </div>

                        <div className={styles.evidenceBox}>{currentChapter.evidenceNote}</div>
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

            <div className={styles.pageDots} aria-label="Chọn trang sách">
              <button
                type="button"
                className={styles.pageDot}
                aria-current={pageIndex === 0 ? 'page' : undefined}
                onClick={() => goToPage(0)}
              >
                Bìa
              </button>
              {AUTISM_GUIDE_CHAPTERS.map((chapter) => (
                <button
                  key={chapter.id}
                  type="button"
                  className={styles.pageDot}
                  aria-label={`Trang ${chapter.pageNumber}`}
                  aria-current={pageIndex === chapter.pageNumber ? 'page' : undefined}
                  onClick={() => goToPage(chapter.pageNumber)}
                >
                  {chapter.pageNumber}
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

          <section className={styles.references} aria-label="Tài liệu khoa học chứng minh">
            <div className={styles.referencesHeader}>
              <h3 className={styles.referencesTitle}>
                <FileText size={15} aria-hidden="true" /> Tài liệu PDF &amp; nghiên cứu khoa học
              </h3>
              <p className={styles.referencesSubtitle}>
                Bố mẹ có thể đọc sâu hơn qua tài liệu nghiên cứu gốc.
              </p>
            </div>
            <ul className={styles.referenceList}>
              {AUTISM_GUIDE_REFERENCES.map((reference) => (
                <li key={reference.id} className={styles.referenceCard}>
                  <div className={styles.referenceTop}>
                    <a
                      href={reference.url}
                      target="_blank"
                      rel="noreferrer"
                      className={styles.referenceLink}
                    >
                      <span>{reference.label}</span>
                      <ExternalLink
                        size={13}
                        className={styles.referenceExternalIcon}
                        aria-hidden="true"
                      />
                    </a>
                    <Badge tone={getReferenceTone(reference.badge)}>{reference.badge}</Badge>
                  </div>
                  <p className={styles.referenceDesc}>{reference.description}</p>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </MotionConfig>
    </Modal>
  );
}
