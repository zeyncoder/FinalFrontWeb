import { useState, useEffect } from 'react';
import api from '../../api/axiosInstance';
import toast from 'react-hot-toast';

const BASE_URL = 'http://localhost:8080';

interface SolutionContact { id?: number; phoneNumber?: string; email?: string; contactType?: string; }
interface FaqItem { id?: number; question: string; answer: string; description?: string; sortOrder?: number; }
interface SolutionPage {
  id?: number; header: string; description: string;
  paymentCount?: number; userCount?: number; imagePath?: string;
  contacts: SolutionContact[]; faqItems: FaqItem[];
}

const SolutionsAdmin = () => {
  const [page, setPage] = useState<SolutionPage | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [editingFaq, setEditingFaq] = useState<FaqItem | null>(null);
  const [faqModal, setFaqModal] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [temp, setTemp] = useState<SolutionPage | null>(null);
  const [search, setSearch] = useState('');

  const fetchPage = async () => {
    try {
      const r = await api.get('/solutions');
      setPage(r.data?.data ?? null);
    } catch { toast.error('Yüklənmədi'); }
    finally { setLoading(false); }
  };
  useEffect(() => { fetchPage(); }, []);

  // Fix: backend uses POST for create-or-update (not PUT)
  const save = async () => {
    if (!temp) return;
    setSaving(true);
    try {
      await api.post('/solutions', {
        header: temp.header,
        description: temp.description,
        paymentCount: temp.paymentCount,
        userCount: temp.userCount,
        contacts: temp.contacts.map(c => ({ phoneNumber: c.phoneNumber, email: c.email, contactType: c.contactType || '' })),
        faqItems: temp.faqItems.map((f, i) => ({ question: f.question, answer: f.answer, description: f.description || '', sortOrder: f.sortOrder ?? i })),
      });
      toast.success('Saxlanıldı');
      setEditMode(false);
      fetchPage();
    } catch { toast.error('Xəta'); }
    finally { setSaving(false); }
  };

  const uploadImg = async () => {
    if (!imageFile || !page?.id) return;
    setUploadingImage(true);
    const fd = new FormData();
    fd.append('file', imageFile);
    try {
      await api.post(`/solutions/${page.id}/image`, fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      toast.success('Yükləndi');
      setImageFile(null);
      fetchPage();
    } catch { toast.error('Xəta'); }
    finally { setUploadingImage(false); }
  };

  const saveFaq = async () => {
    if (!editingFaq || !page?.id) return;
    if (!editingFaq.question.trim() || !editingFaq.answer.trim()) { toast.error('Sual və cavab yazın'); return; }
    try {
      if (editingFaq.id) {
        await api.put(`/solutions/${page.id}/faq/${editingFaq.id}`, { question: editingFaq.question, answer: editingFaq.answer, description: editingFaq.description || '', sortOrder: editingFaq.sortOrder ?? 0 });
      } else {
        await api.post(`/solutions/${page.id}/faq`, { question: editingFaq.question, answer: editingFaq.answer, description: editingFaq.description || '', sortOrder: page.faqItems.length });
      }
      toast.success('FAQ saxlanıldı');
      setFaqModal(false);
      setEditingFaq(null);
      fetchPage();
    } catch { toast.error('Xəta'); }
  };

  const deleteFaq = async (faqId: number) => {
    if (!page?.id || !confirm('Silmək istəyirsiniz?')) return;
    try {
      await api.delete(`/solutions/${page.id}/faq/${faqId}`);
      toast.success('Silindi');
      fetchPage();
    } catch { toast.error('Xəta'); }
  };

  if (loading) return <div style={{ textAlign: 'center', padding: 60, color: '#bbb' }}>Yüklənir...</div>;
  if (!page) return (
    <div style={{ textAlign: 'center', padding: 60 }}>
      <p style={{ color: '#bbb', marginBottom: 20, fontSize: 15 }}>Solutions məlumatı tapılmadı. İlk məlumatı yaradın.</p>
      <button onClick={async () => {
        try {
          await api.post('/solutions', { header: 'All-in-One Solutions\nBuilt for Modern Hotels', description: 'From front desk operations to restaurant POS and inventory control, our unified platform connects every department into one powerful, real-time system.', paymentCount: 15, userCount: 50, contacts: [], faqItems: [] });
          toast.success('Yaradıldı'); fetchPage();
        } catch { toast.error('Xəta'); }
      }} style={{ background: '#1a1a1a', color: '#fff', border: 'none', borderRadius: 8, padding: '10px 24px', fontSize: 14, cursor: 'pointer' }}>
        + Solutions Yarat
      </button>
    </div>
  );

  const current = editMode && temp ? temp : page;

  const filteredFaqs = page.faqItems.filter(f =>
    !search || f.question.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      <style>{`
        .sol-input { border: 1px solid #e8e2da; border-radius: 8px; padding: 10px 14px; font-size: 13.5px; font-family: inherit; color: #222; width: 100%; outline: none; background: #fff; }
        .sol-input:focus { border-color: #bbb; }
        .sol-card { background: #fff; border: 1px solid #e8e2da; border-radius: 14px; padding: 24px; margin-bottom: 20px; }
        .sol-label { font-size: 12px; color: #aaa; font-weight: 500; margin-bottom: 6px; }
      `}</style>

      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <h1 style={{ fontFamily: "'DM Serif Display', serif", fontSize: 26, color: '#111', fontWeight: 400, fontStyle: 'italic' }}>Solutions</h1>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, background: '#fff', border: '1px solid #e8e2da', borderRadius: 8, padding: '6px 12px' }}>
            <span style={{ color: '#bbb', fontSize: 14 }}>🔍</span>
            <input placeholder="Search..." value={search} onChange={e => setSearch(e.target.value)} style={{ border: 'none', outline: 'none', fontSize: 13, color: '#333', width: 140, fontFamily: 'inherit', background: 'transparent' }} />
          </div>
          {editMode ? (
            <>
              <button onClick={() => setEditMode(false)} style={{ border: '1px solid #ddd', background: '#fff', borderRadius: 8, padding: '8px 20px', fontSize: 13, cursor: 'pointer' }}>Ləğv et</button>
              <button onClick={save} disabled={saving} style={{ background: '#1a1a1a', color: '#fff', border: 'none', borderRadius: 8, padding: '8px 20px', fontSize: 13, cursor: 'pointer' }}>{saving ? '...' : 'Saxla'}</button>
            </>
          ) : (
            <button onClick={() => { setTemp({ ...page, contacts: [...page.contacts], faqItems: [...page.faqItems] }); setEditMode(true); }} style={{ background: '#1a1a1a', color: '#fff', border: 'none', borderRadius: 8, padding: '8px 20px', fontSize: 13, cursor: 'pointer' }}>Redaktə et</button>
          )}
        </div>
      </div>

      {/* Header + Description */}
      <div className="sol-card">
        <p style={{ fontFamily: "'DM Serif Display', serif", fontSize: 15, color: '#aaa', marginBottom: 18 }}>Solutions</p>
        <div style={{ display: 'grid', gridTemplateColumns: '120px 1fr', gap: 16, alignItems: 'center', marginBottom: 16 }}>
          <p className="sol-label">Header</p>
          {editMode
            ? <input className="sol-input" value={temp!.header} onChange={e => setTemp({ ...temp!, header: e.target.value })} />
            : <p style={{ fontSize: 13.5, color: '#222' }}>{page.header}</p>}
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '120px 1fr', gap: 16, alignItems: 'start' }}>
          <p className="sol-label">Description</p>
          {editMode
            ? <textarea className="sol-input" rows={3} value={temp!.description} onChange={e => setTemp({ ...temp!, description: e.target.value })} style={{ resize: 'vertical' }} />
            : <p style={{ fontSize: 13.5, color: '#555', lineHeight: 1.6 }}>{page.description}</p>}
        </div>
      </div>

      {/* Payment & User + Image */}
      <div className="sol-card">
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 20 }}>
          <div>
            <p className="sol-label">Payment</p>
            <div style={{ display: 'flex', alignItems: 'center', border: '1px solid #e8e2da', borderRadius: 8, overflow: 'hidden' }}>
              {editMode ? (
                <>
                  <input type="number" value={temp!.paymentCount ?? 0} onChange={e => setTemp({ ...temp!, paymentCount: Number(e.target.value) })} style={{ border: 'none', padding: '10px 14px', fontSize: 16, fontWeight: 600, outline: 'none', flex: 1, fontFamily: 'inherit' }} />
                  <div style={{ display: 'flex', flexDirection: 'column', borderLeft: '1px solid #eee' }}>
                    <button onClick={() => setTemp({ ...temp!, paymentCount: (temp!.paymentCount ?? 0) + 1 })} style={{ border: 'none', background: '#fff', padding: '4px 10px', cursor: 'pointer', fontSize: 12, color: '#888' }}>▲</button>
                    <button onClick={() => setTemp({ ...temp!, paymentCount: Math.max(0, (temp!.paymentCount ?? 0) - 1) })} style={{ border: 'none', background: '#fff', padding: '4px 10px', cursor: 'pointer', fontSize: 12, color: '#888', borderTop: '1px solid #eee' }}>▼</button>
                  </div>
                </>
              ) : <span style={{ padding: '10px 14px', fontSize: 16, fontWeight: 600 }}>{page.paymentCount ?? 0}</span>}
            </div>
          </div>
          <div>
            <p className="sol-label">User</p>
            <div style={{ display: 'flex', alignItems: 'center', border: '1px solid #e8e2da', borderRadius: 8, overflow: 'hidden' }}>
              {editMode ? (
                <>
                  <input type="number" value={temp!.userCount ?? 0} onChange={e => setTemp({ ...temp!, userCount: Number(e.target.value) })} style={{ border: 'none', padding: '10px 14px', fontSize: 16, fontWeight: 600, outline: 'none', flex: 1, fontFamily: 'inherit' }} />
                  <div style={{ display: 'flex', flexDirection: 'column', borderLeft: '1px solid #eee' }}>
                    <button onClick={() => setTemp({ ...temp!, userCount: (temp!.userCount ?? 0) + 1 })} style={{ border: 'none', background: '#fff', padding: '4px 10px', cursor: 'pointer', fontSize: 12, color: '#888' }}>▲</button>
                    <button onClick={() => setTemp({ ...temp!, userCount: Math.max(0, (temp!.userCount ?? 0) - 1) })} style={{ border: 'none', background: '#fff', padding: '4px 10px', cursor: 'pointer', fontSize: 12, color: '#888', borderTop: '1px solid #eee' }}>▼</button>
                  </div>
                </>
              ) : <span style={{ padding: '10px 14px', fontSize: 16, fontWeight: 600 }}>{page.userCount ?? 0}</span>}
            </div>
          </div>
        </div>

        {/* Image upload */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, alignItems: 'start' }}>
          <div style={{ border: '2px dashed #e0dbd4', borderRadius: 12, padding: 24, textAlign: 'center', minHeight: 120, display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 8 }}>
            <input type="file" accept="image/*" id="sol-img" style={{ display: 'none' }} onChange={e => setImageFile(e.target.files?.[0] ?? null)} />
            <label htmlFor="sol-img" style={{ cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
              <span style={{ fontSize: 24, color: '#ccc' }}>📁</span>
              <span style={{ fontSize: 12, color: '#aaa' }}>Click to upload</span>
              <span style={{ fontSize: 11, color: '#ccc' }}>or drag and drop</span>
            </label>
            {imageFile && <p style={{ fontSize: 11, color: '#888', marginTop: 4 }}>{imageFile.name}</p>}
            {imageFile && (
              <button onClick={uploadImg} disabled={uploadingImage} style={{ background: '#1a1a1a', color: '#fff', border: 'none', borderRadius: 6, padding: '6px 14px', fontSize: 12, cursor: 'pointer' }}>
                {uploadingImage ? '...' : 'Yüklə'}
              </button>
            )}
          </div>
          {page.imagePath ? (
            <div style={{ position: 'relative' }}>
              <img src={`${BASE_URL}${page.imagePath}`} alt="solution" style={{ width: '100%', borderRadius: 12, objectFit: 'cover' }} />
              <button
                onClick={async () => {
                  // Delete image by re-saving without imagePath
                  toast('Şəkili silmək üçün yeni şəkil yükləyin');
                }}
                style={{ position: 'absolute', top: 8, right: 8, background: 'rgba(0,0,0,0.5)', color: '#fff', border: 'none', borderRadius: 6, padding: '4px 8px', cursor: 'pointer', fontSize: 12 }}
              >✕</button>
            </div>
          ) : (
            <div style={{ background: '#f0ebe4', borderRadius: 12, minHeight: 120, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#ccc', fontSize: 12 }}>
              Şəkil yoxdur
            </div>
          )}
        </div>
      </div>

      {/* Contacts */}
      <div className="sol-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <p style={{ fontFamily: "'DM Serif Display', serif", fontSize: 15, color: '#111' }}>Contact</p>
          {editMode && (
            <button onClick={() => setTemp({ ...temp!, contacts: [...temp!.contacts, { phoneNumber: '', email: '', contactType: 'PHONE' }] })} style={{ width: 28, height: 28, borderRadius: '50%', border: '1px solid #ddd', background: '#1a1a1a', color: '#fff', cursor: 'pointer', fontSize: 16, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>+</button>
          )}
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {current.contacts.map((c, i) => (
            <div key={i} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              <div style={{ display: 'flex', alignItems: 'center', border: '1px solid #e8e2da', borderRadius: 8, overflow: 'hidden' }}>
                {editMode
                  ? <input value={temp!.contacts[i]?.phoneNumber ?? ''} onChange={e => { const cs = [...temp!.contacts]; cs[i] = { ...cs[i], phoneNumber: e.target.value }; setTemp({ ...temp!, contacts: cs }); }} placeholder="+(994)50 000 0000" style={{ border: 'none', padding: '10px 12px', fontSize: 13, flex: 1, outline: 'none', fontFamily: 'inherit' }} />
                  : <span style={{ padding: '10px 12px', fontSize: 13, color: '#555' }}>{c.phoneNumber || '-'}</span>}
                <span style={{ padding: '0 10px', color: '#ccc', fontSize: 14 }}>📞</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', border: '1px solid #e8e2da', borderRadius: 8, overflow: 'hidden' }}>
                {editMode
                  ? <input value={temp!.contacts[i]?.email ?? ''} onChange={e => { const cs = [...temp!.contacts]; cs[i] = { ...cs[i], email: e.target.value }; setTemp({ ...temp!, contacts: cs }); }} placeholder="webonly@gmail.com" style={{ border: 'none', padding: '10px 12px', fontSize: 13, flex: 1, outline: 'none', fontFamily: 'inherit' }} />
                  : <span style={{ padding: '10px 12px', fontSize: 13, color: '#555' }}>{c.email || '-'}</span>}
                <span style={{ padding: '0 10px', color: '#ccc', fontSize: 14 }}>✉️</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* FAQ */}
      <div className="sol-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <p style={{ fontFamily: "'DM Serif Display', serif", fontSize: 15, color: '#111' }}>FAQ's</p>
          <button onClick={() => { setEditingFaq({ question: '', answer: '' }); setFaqModal(true); }} style={{ width: 28, height: 28, borderRadius: '50%', border: '1px solid #ddd', background: '#1a1a1a', color: '#fff', cursor: 'pointer', fontSize: 16, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>+</button>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '120px 1fr', gap: 8, alignItems: 'center', marginBottom: 16, borderBottom: '1px solid #f0ebe4', paddingBottom: 12 }}>
          <p className="sol-label">Description</p>
          <p style={{ fontSize: 13, color: '#555' }}>Find quick answers to the most common questions about our hotel CRM &amp; ERP system.</p>
        </div>
        {filteredFaqs.map((faq, idx) => (
          <div key={faq.id ?? idx} style={{ borderBottom: '1px solid #f5f2ee', padding: '14px 0' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <div style={{ flex: 1 }}>
                <p className="sol-label" style={{ marginBottom: 2 }}>Questions</p>
                <p style={{ fontSize: 13, color: '#222' }}>{faq.question}</p>
                <p className="sol-label" style={{ marginTop: 8, marginBottom: 2 }}>Answer</p>
                <p style={{ fontSize: 13, color: '#555', lineHeight: 1.6 }}>{faq.answer}</p>
              </div>
              <div style={{ display: 'flex', gap: 8, marginLeft: 16, flexShrink: 0 }}>
                <button onClick={() => { setEditingFaq({ ...faq }); setFaqModal(true); }} style={{ color: '#888', fontSize: 12, background: 'none', border: '1px solid #e8e2da', borderRadius: 6, cursor: 'pointer', padding: '4px 10px' }}>Redaktə</button>
                <button onClick={e => { e.stopPropagation(); if (confirm('Silmək?')) deleteFaq(faq.id!); }} style={{ color: '#f87171', fontSize: 12, background: 'none', border: '1px solid #fca5a5', borderRadius: 6, cursor: 'pointer', padding: '4px 10px' }}>Sil 🗑️</button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* FAQ Modal */}
      {faqModal && editingFaq && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 200, padding: 24 }}>
          <div style={{ background: '#fff', borderRadius: 16, padding: 32, width: '100%', maxWidth: 480 }}>
            <h3 style={{ fontFamily: "'DM Serif Display', serif", fontSize: 20, marginBottom: 24 }}>{editingFaq.id ? 'FAQ Redaktəsi' : 'Yeni FAQ'}</h3>
            <div style={{ marginBottom: 16 }}>
              <p className="sol-label">Sual</p>
              <input className="sol-input" value={editingFaq.question} onChange={e => setEditingFaq({ ...editingFaq, question: e.target.value })} />
            </div>
            <div style={{ marginBottom: 24 }}>
              <p className="sol-label">Cavab</p>
              <textarea className="sol-input" rows={4} value={editingFaq.answer} onChange={e => setEditingFaq({ ...editingFaq, answer: e.target.value })} style={{ resize: 'vertical' }} />
            </div>
            <div style={{ display: 'flex', gap: 10 }}>
              <button onClick={saveFaq} style={{ flex: 1, background: '#1a1a1a', color: '#fff', border: 'none', borderRadius: 8, padding: '11px', cursor: 'pointer', fontSize: 14 }}>Saxla</button>
              <button onClick={() => { setFaqModal(false); setEditingFaq(null); }} style={{ flex: 1, border: '1px solid #ddd', background: '#fff', borderRadius: 8, padding: '11px', cursor: 'pointer', fontSize: 14 }}>Ləğv et</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
export default SolutionsAdmin;
