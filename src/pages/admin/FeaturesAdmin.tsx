import { useState, useEffect, useRef } from 'react';
import api from '../../api/axiosInstance';
import toast from 'react-hot-toast';

const BASE_URL = 'http://localhost:8080';

interface FeatureItem { id?: number; header: string; description: string; sortOrder?: number; }
interface FeatureSection { id?: number; title: string; sortOrder?: number; items: FeatureItem[]; imagePaths?: string[]; }
interface FeaturePage { id?: number; header: string; sections: FeatureSection[]; }

const FeaturesAdmin = () => {
  const [page, setPage] = useState<FeaturePage | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState(0);
  const [editingSection, setEditingSection] = useState<FeatureSection | null>(null);
  const [saving, setSaving] = useState(false);
  const [newItem, setNewItem] = useState({ header: '', description: '' });
  const [uploadingId, setUploadingId] = useState<number | null>(null);
  const fileRefs = useRef<Record<number, HTMLInputElement | null>>({});

  const fetchPage = async () => {
    try {
      const r = await api.get('/features');
      setPage(r.data?.data ?? null);
    } catch { toast.error('Yüklənmədi'); }
    finally { setLoading(false); }
  };
  useEffect(() => { fetchPage(); }, []);

  const saveSection = async () => {
    if (!editingSection || !page?.id) return;
    setSaving(true);
    try {
      if (editingSection.id) {
        await api.put(`/features/${page.id}/sections/${editingSection.id}`, {
          title: editingSection.title,
          sortOrder: editingSection.sortOrder ?? 0,
          items: editingSection.items.map((item, i) => ({ header: item.header, description: item.description, sortOrder: i })),
        });
      } else {
        await api.post(`/features/${page.id}/sections`, {
          title: editingSection.title,
          sortOrder: page.sections.length,
          items: editingSection.items.map((item, i) => ({ header: item.header, description: item.description, sortOrder: i })),
        });
      }
      toast.success('Saxlanıldı');
      setEditingSection(null);
      fetchPage();
    } catch { toast.error('Xəta'); }
    finally { setSaving(false); }
  };

  const deleteSection = async (sectionId: number) => {
    if (!page?.id || !confirm('Bu bölməni silmək istəyirsiniz?')) return;
    try {
      await api.delete(`/features/${page.id}/sections/${sectionId}`);
      toast.success('Silindi');
      setActiveTab(0);
      fetchPage();
    } catch { toast.error('Xəta'); }
  };

  const uploadImg = async (sectionId: number, file: File) => {
    if (!page?.id) return;
    setUploadingId(sectionId);
    const fd = new FormData();
    fd.append('file', file);
    try {
      await api.post(`/features/${page.id}/sections/${sectionId}/images`, fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      toast.success('Yükləndi');
      fetchPage();
    } catch { toast.error('Xəta'); }
    finally { setUploadingId(null); }
  };

  const deleteImg = async (sectionId: number, imagePath: string) => {
    if (!page?.id) return;
    try {
      await api.delete(`/features/${page.id}/sections/${sectionId}/images`, { params: { imagePath } });
      toast.success('Silindi');
      fetchPage();
    } catch { toast.error('Xəta'); }
  };

  const addItemLocally = () => {
    if (!editingSection || !newItem.header.trim()) { toast.error('Başlıq yazın'); return; }
    setEditingSection({ ...editingSection, items: [...editingSection.items, { header: newItem.header, description: newItem.description, sortOrder: editingSection.items.length }] });
    setNewItem({ header: '', description: '' });
  };

  if (loading) return <div style={{ textAlign: 'center', padding: 60, color: '#bbb' }}>Yüklənir...</div>;
  if (!page) return (
    <div style={{ textAlign: 'center', padding: 60 }}>
      <p style={{ color: '#bbb', marginBottom: 20, fontSize: 15 }}>Features məlumatı tapılmadı. İlk məlumatı yaradın.</p>
      <button onClick={async () => {
        try {
          await api.put('/features', { header: 'One Platform. Every Hotel Operation.', sections: [] });
          toast.success('Yaradıldı'); fetchPage();
        } catch { toast.error('Xəta'); }
      }} style={{ background: '#1a1a1a', color: '#fff', border: 'none', borderRadius: 8, padding: '10px 24px', fontSize: 14, cursor: 'pointer' }}>
        + Features Yarat
      </button>
    </div>
  );

  const activeSection = page.sections[activeTab];

  return (
    <div>
      <style>{`
        .feat-input { border: 1px solid #e8e2da; border-radius: 8px; padding: 9px 14px; font-size: 13.5px; font-family: inherit; color: #222; width: 100%; outline: none; background: #fff; }
        .feat-card { background: #fff; border: 1px solid #e8e2da; border-radius: 14px; padding: 24px; }
        .feat-tab { border: 1.5px solid #e0dbd4; background: #fff; color: #888; padding: 7px 18px; border-radius: 20px; font-size: 13px; cursor: pointer; font-family: inherit; transition: all .15s; white-space: nowrap; }
        .feat-tab.active { background: #1a1a1a; color: #fff; border-color: #1a1a1a; }
        .feat-label { font-size: 12px; color: #aaa; font-weight: 500; }
      `}</style>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <h1 style={{ fontFamily: "'DM Serif Display', serif", fontSize: 26, color: '#111', fontWeight: 400, fontStyle: 'italic' }}>Features</h1>
      </div>

      {/* Header card */}
      <div className="feat-card" style={{ marginBottom: 20 }}>
        <div style={{ display: 'grid', gridTemplateColumns: '80px 1fr', gap: 16, alignItems: 'center', marginBottom: 20 }}>
          <p className="feat-label">Header</p>
          <p style={{ fontSize: 13.5, color: '#222' }}>{page.header}</p>
        </div>

        {/* Section Tabs */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
          <p style={{ fontFamily: "'DM Serif Display', serif", fontSize: 15, color: '#111' }}>Sections</p>
          <button onClick={() => setEditingSection({ title: '', items: [] })} style={{ width: 28, height: 28, borderRadius: '50%', border: '1px solid #ddd', background: '#1a1a1a', color: '#fff', cursor: 'pointer', fontSize: 16, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>+</button>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {page.sections.map((s, i) => (
            <button key={s.id ?? i} className={`feat-tab ${activeTab === i ? 'active' : ''}`} onClick={() => setActiveTab(i)}>
              {activeTab === i && <span style={{ marginRight: 6, fontSize: 12 }}>+</span>}{s.title}
            </button>
          ))}
        </div>
      </div>

      {/* Active Section */}
      {activeSection && (
        <div className="feat-card" style={{ marginBottom: 20 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
            <p style={{ fontFamily: "'DM Serif Display', serif", fontSize: 16, color: '#111' }}>{activeSection.title}</p>
            <div style={{ display: 'flex', gap: 8 }}>
              <button onClick={() => setEditingSection({ ...activeSection, items: [...activeSection.items] })} style={{ border: '1px solid #ddd', background: '#fff', borderRadius: 8, padding: '6px 14px', fontSize: 12, cursor: 'pointer' }}>Redaktə</button>
              <button onClick={() => deleteSection(activeSection.id!)} style={{ border: '1px solid #fca5a5', background: '#fff', color: '#f87171', borderRadius: 8, padding: '6px 14px', fontSize: 12, cursor: 'pointer' }}>Sil</button>
            </div>
          </div>

          {/* Items table matching Figma */}
          <div style={{ marginBottom: 24 }}>
            {activeSection.items.map((item, idx) => (
              <div key={item.id ?? idx} style={{ display: 'grid', gridTemplateColumns: '90px 1fr 110px 1fr', gap: 16, alignItems: 'center', borderBottom: '1px solid #f8f5f1', padding: '12px 0' }}>
                <p className="feat-label">Header #{idx + 1}</p>
                <div style={{ border: '1px solid #e8e2da', borderRadius: 8, padding: '8px 12px', background: '#faf8f5' }}>
                  <p style={{ fontSize: 13.5, color: '#222' }}>{item.header}</p>
                </div>
                <p className="feat-label">Description</p>
                <div style={{ border: '1px solid #e8e2da', borderRadius: 8, padding: '8px 12px', background: '#faf8f5' }}>
                  <p style={{ fontSize: 13, color: '#666' }}>{item.description}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Images grid */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12 }}>
            {/* Upload slot */}
            <div style={{ border: '2px dashed #e0dbd4', borderRadius: 10, padding: 16, textAlign: 'center', cursor: 'pointer', minHeight: 100, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
              {/* Use unique id per section */}
              <input
                type="file"
                accept="image/*"
                id={`feat-img-${activeSection.id}`}
                style={{ display: 'none' }}
                ref={el => { if (activeSection.id) fileRefs.current[activeSection.id] = el; }}
                onChange={e => {
                  const file = e.target.files?.[0];
                  if (file && activeSection.id) uploadImg(activeSection.id, file);
                }}
              />
              <label htmlFor={`feat-img-${activeSection.id}`} style={{ cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
                <span style={{ fontSize: 20, color: '#ccc' }}>📁</span>
                <span style={{ fontSize: 11, color: '#aaa' }}>Click to upload</span>
                <span style={{ fontSize: 10, color: '#ccc' }}>or drag and drop</span>
              </label>
              {uploadingId === activeSection.id && <span style={{ fontSize: 11, color: '#888' }}>Yüklənir...</span>}
            </div>

            {/* Existing images */}
            {activeSection.imagePaths?.map((path, pidx) => (
              <div key={pidx} style={{ position: 'relative', borderRadius: 10, overflow: 'hidden', aspectRatio: '1' }}>
                <img src={`${BASE_URL}${path}`} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                <div style={{ position: 'absolute', top: 4, right: 4, display: 'flex', gap: 4 }}>
                  <button
                    onClick={() => { if (activeSection.id) fileRefs.current[activeSection.id]?.click(); }}
                    style={{ background: 'rgba(0,0,0,0.55)', color: '#fff', border: 'none', borderRadius: 4, width: 22, height: 22, cursor: 'pointer', fontSize: 12, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                    title="Dəyiş"
                  >↻</button>
                  <button onClick={() => { if (activeSection.id) deleteImg(activeSection.id, path); }} style={{ background: 'rgba(0,0,0,0.55)', color: '#fff', border: 'none', borderRadius: 4, width: 22, height: 22, cursor: 'pointer', fontSize: 11, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>✕</button>
                </div>
                <div style={{ position: 'absolute', bottom: 6, left: '50%', transform: 'translateX(-50%)', color: 'rgba(255,255,255,0.5)', fontSize: 10 }}>#{pidx + 1}</div>
              </div>
            ))}

            {/* Placeholder slots up to 3 total images shown */}
            {Array.from({ length: Math.max(0, 3 - (activeSection.imagePaths?.length ?? 0)) }).map((_, i) => (
              <div key={`ph-${i}`} style={{ border: '1px solid #e8e2da', borderRadius: 10, minHeight: 100, background: '#f8f5f1', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <span style={{ fontSize: 11, color: '#ccc' }}>#{(activeSection.imagePaths?.length ?? 0) + i + 1}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Edit/Create Section Modal */}
      {editingSection && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 200, padding: 24 }}>
          <div style={{ background: '#fff', borderRadius: 16, padding: 32, width: '100%', maxWidth: 640, maxHeight: '90vh', overflowY: 'auto' }}>
            <h3 style={{ fontFamily: "'DM Serif Display', serif", fontSize: 20, marginBottom: 24 }}>
              {editingSection.id ? 'Bölmə Redaktəsi' : 'Yeni Bölmə'}
            </h3>
            <div style={{ marginBottom: 20 }}>
              <p className="feat-label" style={{ marginBottom: 6 }}>Bölmə başlığı</p>
              <input className="feat-input" value={editingSection.title} onChange={e => setEditingSection({ ...editingSection, title: e.target.value })} placeholder="məs: Operations Management" />
            </div>
            <div style={{ marginBottom: 20 }}>
              <p style={{ fontSize: 13, fontWeight: 500, color: '#333', marginBottom: 12 }}>Elementlər</p>
              {editingSection.items.map((item, idx) => (
                <div key={idx} style={{ background: '#f8f5f1', borderRadius: 8, padding: '10px 14px', marginBottom: 8, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <p style={{ fontSize: 13, fontWeight: 500, color: '#222' }}>{item.header}</p>
                    <p style={{ fontSize: 12, color: '#888', marginTop: 2 }}>{item.description}</p>
                  </div>
                  <button onClick={() => setEditingSection({ ...editingSection, items: editingSection.items.filter((_, i) => i !== idx) })} style={{ color: '#f87171', background: 'none', border: 'none', cursor: 'pointer', fontSize: 16 }}>✕</button>
                </div>
              ))}
            </div>
            <div style={{ background: '#f8f5f1', borderRadius: 10, padding: 16, marginBottom: 20 }}>
              <p style={{ fontSize: 12, color: '#888', marginBottom: 10, fontWeight: 500 }}>Yeni element əlavə et</p>
              <input className="feat-input" style={{ marginBottom: 8 }} value={newItem.header} onChange={e => setNewItem({ ...newItem, header: e.target.value })} placeholder="Element başlığı" />
              <input className="feat-input" style={{ marginBottom: 10 }} value={newItem.description} onChange={e => setNewItem({ ...newItem, description: e.target.value })} placeholder="Təsvir" />
              <button onClick={addItemLocally} style={{ background: '#1a1a1a', color: '#fff', border: 'none', borderRadius: 8, padding: '8px 16px', fontSize: 13, cursor: 'pointer' }}>+ Əlavə et</button>
            </div>
            <div style={{ display: 'flex', gap: 10 }}>
              <button onClick={saveSection} disabled={saving} style={{ flex: 1, background: '#1a1a1a', color: '#fff', border: 'none', borderRadius: 8, padding: '11px', cursor: 'pointer', fontSize: 14 }}>{saving ? '...' : 'Saxla'}</button>
              <button onClick={() => setEditingSection(null)} style={{ flex: 1, border: '1px solid #ddd', background: '#fff', borderRadius: 8, padding: '11px', cursor: 'pointer', fontSize: 14 }}>Ləğv et</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
export default FeaturesAdmin;
