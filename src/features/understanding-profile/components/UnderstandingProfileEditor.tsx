import { useState } from 'react';
import { Edit3, Eye, HeartHandshake, Plus, Printer, ShieldAlert, Trash2 } from 'lucide-react';
import { Badge, Button, Card } from '@/components/ui';
import { PROFILE_SECTIONS } from '../data/profile.data';
import type {
  ProfileSectionKey,
  UnderstandingProfile,
  UnderstandingProfileItem,
} from '../types/profile.types';

export interface UnderstandingProfileEditorProps {
  profile: UnderstandingProfile;
  onChange: (next: UnderstandingProfile) => void;
  onOpenGrandparentView?: () => void;
}

export function UnderstandingProfileEditor({
  profile,
  onChange,
  onOpenGrandparentView,
}: UnderstandingProfileEditorProps) {
  const [selectedSection, setSelectedSection] = useState<ProfileSectionKey>('interests');
  const [newText, setNewText] = useState('');
  const [shareNew, setShareNew] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingText, setEditingText] = useState('');

  const updateItems = (nextItems: UnderstandingProfileItem[]) => {
    onChange({
      ...profile,
      items: nextItems,
      updatedAt: new Date().toISOString(),
    });
  };

  const handleAddItem = () => {
    const trimmed = newText.trim();
    if (!trimmed) return;
    const item: UnderstandingProfileItem = {
      id: `prof-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      section: selectedSection,
      text: trimmed,
      shareWithGrandparents: shareNew,
    };
    updateItems([...profile.items, item]);
    setNewText('');
    setShareNew(false);
  };

  const handleToggleShare = (id: string) => {
    updateItems(
      profile.items.map((item) =>
        item.id === id ? { ...item, shareWithGrandparents: !item.shareWithGrandparents } : item
      )
    );
  };

  const handleSelectForSos = (id: string) => {
    updateItems(
      profile.items.map((item) => ({
        ...item,
        useInSos: item.id === id ? !item.useInSos : false,
      }))
    );
  };

  const handleDeleteItem = (id: string) => {
    updateItems(profile.items.filter((item) => item.id !== id));
  };

  const currentSectionMeta =
    PROFILE_SECTIONS.find((s) => s.key === selectedSection) ?? PROFILE_SECTIONS[0]!;

  return (
    <Card>
      <div className="progress-card-head">
        <div>
          <h3 style={{ fontSize: '1.05rem', fontWeight: 800 }}>
            <HeartHandshake size={18} color="#0284c7" aria-hidden="true" />
            Hồ sơ “Hiểu Con” một trang
          </h3>
          <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
            Tổng hợp điều giúp gia đình hiểu và đồng hành cùng con. Bố mẹ chủ động chọn từng mục
            chia sẻ cho ông bà và chọn tối đa 1 lưu ý riêng hiển thị trong SOS.
          </p>
        </div>
        {onOpenGrandparentView ? (
          <Button variant="secondary" onClick={onOpenGrandparentView}>
            <Eye size={15} aria-hidden="true" />
            Cho ông bà xem / Bản in
          </Button>
        ) : null}
      </div>

      <label className="activity-log-field">
        <span className="activity-log-field__label">Tên gọi thân mật của con trong hồ sơ</span>
        <input
          type="text"
          className="activity-note-input"
          value={profile.childNickname}
          onChange={(e) =>
            onChange({
              ...profile,
              childNickname: e.target.value,
              updatedAt: new Date().toISOString(),
            })
          }
        />
      </label>

      <div className="record-form-box">
        <div className="record-form-grid">
          <label className="activity-log-field">
            <span className="activity-log-field__label">Chọn mục hồ sơ</span>
            <select
              className="schedule-today-select"
              value={selectedSection}
              onChange={(e) => setSelectedSection(e.target.value as ProfileSectionKey)}
            >
              {PROFILE_SECTIONS.map((sec) => (
                <option key={sec.key} value={sec.key}>
                  {sec.label}
                </option>
              ))}
            </select>
          </label>
          <label className="activity-log-field">
            <span className="activity-log-field__label">Nội dung mục hồ sơ</span>
            <input
              type="text"
              className="activity-note-input"
              placeholder={currentSectionMeta.placeholder}
              value={newText}
              onChange={(e) => setNewText(e.target.value)}
            />
          </label>
        </div>

        <div className="quick-need-settings-footer">
          <label className="reward-toggle-row">
            <input
              type="checkbox"
              checked={shareNew}
              onChange={(e) => setShareNew(e.target.checked)}
            />
            Chia sẻ mục này cho ông bà xem
          </label>
          <Button onClick={handleAddItem} disabled={!newText.trim()}>
            <Plus size={15} aria-hidden="true" />
            Thêm vào Hồ sơ Hiểu Con
          </Button>
        </div>
      </div>

      <div className="profile-sections-grid">
        {PROFILE_SECTIONS.map((sec) => {
          const items = profile.items.filter((item) => item.section === sec.key);
          return (
            <div key={sec.key} className="profile-section-card">
              <div className="profile-section-card__head">
                <strong>{sec.label}</strong>
                <Badge tone="neutral">{items.length}</Badge>
              </div>
              {items.length === 0 ? (
                <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                  Chưa có ghi chú mục này.
                </p>
              ) : (
                <ul className="profile-items-list">
                  {items.map((item) => (
                    <li key={item.id} className="profile-item-row">
                      {editingId === item.id ? (
                        <div className="input-with-quick">
                          <input
                            type="text"
                            aria-label="Sửa nội dung mục hồ sơ"
                            className="activity-note-input"
                            value={editingText}
                            onChange={(e) => setEditingText(e.target.value)}
                          />
                          <Button
                            onClick={() => {
                              if (editingText.trim()) {
                                updateItems(
                                  profile.items.map((it) =>
                                    it.id === item.id ? { ...it, text: editingText.trim() } : it
                                  )
                                );
                              }
                              setEditingId(null);
                            }}
                          >
                            Lưu
                          </Button>
                        </div>
                      ) : (
                        <p className="profile-item-text">{item.text}</p>
                      )}

                      <div className="profile-item-controls">
                        <label className="reward-toggle-row" style={{ fontSize: '0.76rem' }}>
                          <input
                            type="checkbox"
                            aria-label={`Chia sẻ cho ông bà: ${item.text}`}
                            checked={item.shareWithGrandparents}
                            onChange={() => handleToggleShare(item.id)}
                          />
                          Chia sẻ cho ông bà
                        </label>
                        <button
                          type="button"
                          aria-label={`Hiện trong SOS: ${item.text}`}
                          aria-pressed={Boolean(item.useInSos)}
                          className={`pill-btn ${item.useInSos ? 'pill-btn--active' : ''}`}
                          onClick={() => handleSelectForSos(item.id)}
                        >
                          <ShieldAlert size={13} aria-hidden="true" />
                          {item.useInSos ? 'Đang hiện trong SOS' : 'Hiện trong SOS'}
                        </button>
                        <Button
                          variant="secondary"
                          onClick={() => {
                            setEditingId(item.id);
                            setEditingText(item.text);
                          }}
                        >
                          <Edit3 size={13} aria-hidden="true" />
                          Sửa
                        </Button>
                        <Button variant="secondary" onClick={() => handleDeleteItem(item.id)}>
                          <Trash2 size={13} aria-hidden="true" />
                        </Button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          );
        })}
      </div>
    </Card>
  );
}

export function GrandparentProfilePrintButton() {
  return (
    <Button variant="secondary" onClick={() => window.print()}>
      <Printer size={15} aria-hidden="true" />
      In hồ sơ 1 trang
    </Button>
  );
}
