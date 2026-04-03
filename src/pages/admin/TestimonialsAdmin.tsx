import { useState, useEffect } from 'react';
import api from '../../api/axiosInstance';
import toast from 'react-hot-toast';

interface TestimonialClient { id: number; header: string; description: string; logoPath?: string; imagePath?: string; sortOrder?: number; }
interface TestimonialPage { id?: number; header: string; description: string; clients: TestimonialClient[]; }
const BASE_URL = 'http://localhost:8080';

const TestimonialsAdmin = () => {
  const [page, setPage] = useState<TestimonialPage | null>(null);
  const [loading, setLoading] = useState(true);
  const [editingClient, setEditingClient] = useState<Partial<TestimonialClient> | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [saving, setSaving] = useState(false);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [uploadingType, setUploadingType] = useState<'image' | 'logo' | null>(null);
  const [uploadTarget, setUploadTarget] = useState<number | null>(null);

  const fetchPage = async () => {
    try { const r = await api.get('/testimonials'); setPage(r.data?.data ?? null); }
    catch { toast.error('Yüklənmədi'); } finally { setLoading(false); }
  };
  useEffect(() => { fetchPage(); }, []);

  const saveClient = async () => {
    if (!editingClient?.header?.trim() || !editingClient?.description?.trim()) { toast.error('Başlıq və mətn yazın'); return; }
    setSaving(true);
    try {
      if (isNew) await api.post('/testimonials/clients', { testimonialPageId: page!.id, header: editingClient.header, description: editingClient.description, sortOrder: editingClient.sortOrder ?? 0 });
      else await api.put(`/testimonials/clients/${editingClient.id}`, { header: editingClient.header, description: editingClient.description, sortOrder: editingClient.sortOrder, testimonialPageId: page!.id });
      toast.success(isNew ? 'Əlavə edildi' : 'Yeniləndi'); setEditingClient(null); fetchPage();
    } catch { toast.error('Xəta'); } finally { setSaving(false); }
  };

  const deleteClient = async (id: number) => {
    if (!confirm('Silmək istəyirsiniz?')) return;
    try { await api.delete(`/testimonials/clients/${id}`); toast.success('Silindi'); fetchPage(); }
    catch { toast.error('Xəta'); }
  };

  const uploadFile = async (clientId: number, type: 'image' | 'logo') => {
    const file = type === 'image' ? imageFile : logoFile;
    if (!file) { toast.error('Fayl seçin'); return; }
    setUploadingType(type); setUploadTarget(clientId);
    const fd = new FormData(); fd.append('file', file);
    try {
      await api.post(`/testimonials/clients/${clientId}/${type}`, fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      toast.success('Yükləndi');
      if (type === 'image') setImageFile(null); else setLogoFile(null);
      fetchPage();
    } catch { toast.error('Xəta'); } finally { setUploadingType(null); setUploadTarget(null); }
  };

  if (loading) return <div style={{ textAlign: 'center', padding: 60, color: '#bbb' }}>Yüklənir...</div>;

  return (
    <div>
      <style>{`
        .test-label { font-size: 12px; color: #aaa; font-weight: 500; }
        .test-input { border: 1px solid #e8e2da; border-radius: 8px; padding: 9px 14px; font-size: 13.5px; font-family: inherit; color: #222; width: 100%; outline: none; background: #fff; }
        .test-card { background: #fff; border: 1px solid #e8e2da; border-radius: 14px; padding: 24px; margin-bottom: 16px; }
        .upload-box { border: 2px dashed #e0dbd4; border-radius: 10px; padding: 20px; text-align: center; min-height: 100px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 6px; cursor: pointer; background: #faf8f5; }
      `}</style>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <div>
          <h1 style={{ fontFamily: "'DM Serif Display', serif", fontSize: 26, color: '#111', fontWeight: 400 }}>Testimonials</h1>
        </div>
        <button onClick={() => { setIsNew(true); setEditingClient({ header: '', description: '', sortOrder: 0 }); }} style={{ background: '#1a1a1a', color: '#fff', border: 'none', borderRadius: 8, padding: '8px 20px', fontSize: 13, cursor: 'pointer' }}>+ Yeni Client</button>
      </div>

      {/* Page Header */}
      {page && (
        <div className="test-card">
          <p style={{ fontFamily: "'DM Serif Display', serif", fontSize: 15, color: '#aaa', marginBottom: 16 }}>Testimonials</p>
          <div style={{ display: 'grid', gridTemplateColumns: '80px 1fr 100px 1fr', gap: 16, alignItems: 'center' }}>
            <p className="test-label">Header</p>
            <p style={{ fontSize: 13.5, color: '#222' }}>{page.header}</p>
            <p className="test-label">Description</p>
            <p style={{ fontSize: 13, color: '#555' }}>{page.description}</p>
          </div>
        </div>
      )}

      {/* Clients */}
      {page && (
        <div className="test-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
            <p style={{ fontFamily: "'DM Serif Display', serif", fontSize: 15, color: '#111' }}>Clients</p>
            <button onClick={() => { setIsNew(true); setEditingClient({ header: '', description: '', sortOrder: 0 }); }} style={{ width: 28, height: 28, borderRadius: '50%', border: '1px solid #ddd', background: '#fff', cursor: 'pointer', fontSize: 16 }}>+</button>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {page.clients.map(client => (
              <div key={client.id} style={{ border: '1px solid #f0ebe4', borderRadius: 12, padding: 20 }}>
                <div style={{ display: 'grid', gridTemplateColumns: '80px 1fr auto', gap: 12, alignItems: 'center', marginBottom: 16 }}>
                  <p className="test-label">Header</p>
                  <p style={{ fontSize: 13.5, color: '#222', fontWeight: 500 }}>{client.header}</p>
                  <button onClick={() => deleteClient(client.id)} style={{ color: '#f87171', fontSize: 12, background: 'none', border: 'none', cursor: 'pointer' }}>Delete Client 🗑️</button>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '80px 1fr', gap: 12, alignItems: 'start', marginBottom: 16 }}>
                  <p className="test-label">Description</p>
                  <p style={{ fontSize: 13, color: '#555', lineHeight: 1.6 }}>{client.description}</p>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12 }}>
                  {/* Upload area */}
                  <div className="upload-box">
                    <input type="file" accept="image/*" id={`img-main-${client.id}`} style={{ display: 'none' }} onChange={e => setImageFile(e.target.files?.[0] ?? null)} />
                    <label htmlFor={`img-main-${client.id}`} style={{ cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
                      <span style={{ fontSize: 20 }}>📁</span>
                      <span style={{ fontSize: 11, color: '#aaa' }}>Click to upload</span>
                      <span style={{ fontSize: 10, color: '#ccc' }}>or drag and drop</span>
                    </label>
                    {imageFile && (
                      <button onClick={() => uploadFile(client.id, 'image')} disabled={uploadingType === 'image' && uploadTarget === client.id} style={{ marginTop: 6, background: '#1a1a1a', color: '#fff', border: 'none', borderRadius: 6, padding: '5px 12px', fontSize: 11, cursor: 'pointer' }}>
                        {uploadingType === 'image' && uploadTarget === client.id ? '...' : 'Image Yüklə'}
                      </button>
                    )}
                  </div>
                  {/* Logo */}
                  <div style={{ border: '1px solid #f0ebe4', borderRadius: 10, padding: 12, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: 100, gap: 8 }}>
                    {client.logoPath ? (
                      <img src={`${BASE_URL}${client.logoPath}`} alt="logo" style={{ maxHeight: 48, objectFit: 'contain' }} />
                    ) : <span style={{ color: '#ddd', fontSize: 12 }}>Logo</span>}
                    <input type="file" accept="image/*" id={`logo-${client.id}`} style={{ display: 'none' }} onChange={e => setLogoFile(e.target.files?.[0] ?? null)} />
                    <label htmlFor={`logo-${client.id}`} style={{ fontSize: 11, color: '#aaa', cursor: 'pointer', textDecoration: 'underline' }}>Logo dəyiş</label>
                    {logoFile && <button onClick={() => uploadFile(client.id, 'logo')} style={{ background: '#1a1a1a', color: '#fff', border: 'none', borderRadius: 6, padding: '4px 10px', fontSize: 11, cursor: 'pointer' }}>Yüklə</button>}
                    <button onClick={() => { setIsNew(false); setEditingClient({ ...client }); }} style={{ color: '#888', fontSize: 11, background: 'none', border: 'none', cursor: 'pointer', marginTop: 4 }}>Redaktə et</button>
                  </div>
                  {/* Image */}
                  <div style={{ border: '1px solid #f0ebe4', borderRadius: 10, overflow: 'hidden', minHeight: 100 }}>
                    {client.imagePath ? (
                      <img src={`${BASE_URL}${client.imagePath}`} alt={client.header} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    ) : <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', minHeight: 100, color: '#ddd', fontSize: 12 }}>Image</div>}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Add/Edit Modal */}
      {editingClient && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 200, padding: 24 }}>
          <div style={{ background: '#fff', borderRadius: 16, padding: 32, width: '100%', maxWidth: 480 }}>
            <h3 style={{ fontFamily: "'DM Serif Display', serif", fontSize: 20, marginBottom: 24 }}>{isNew ? 'Yeni Client' : 'Client Redaktəsi'}</h3>
            <div style={{ marginBottom: 16 }}>
              <p className="test-label" style={{ marginBottom: 6 }}>Header (vəzifə / şirkət)</p>
              <input className="test-input" value={editingClient.header ?? ''} onChange={e => setEditingClient({ ...editingClient, header: e.target.value })} placeholder="məs: General Manager, City Hotel" />
            </div>
            <div style={{ marginBottom: 16 }}>
              <p className="test-label" style={{ marginBottom: 6 }}>Sitat / Rəy</p>
              <textarea className="test-input" rows={4} style={{ resize: 'vertical' }} value={editingClient.description ?? ''} onChange={e => setEditingClient({ ...editingClient, description: e.target.value })} placeholder="Müştərinin rəyi..." />
            </div>
            <div style={{ marginBottom: 24 }}>
              <p className="test-label" style={{ marginBottom: 6 }}>Sıra</p>
              <input className="test-input" type="number" value={editingClient.sortOrder ?? 0} onChange={e => setEditingClient({ ...editingClient, sortOrder: Number(e.target.value) })} />
            </div>
            <div style={{ display: 'flex', gap: 10 }}>
              <button onClick={saveClient} disabled={saving} style={{ flex: 1, background: '#1a1a1a', color: '#fff', border: 'none', borderRadius: 8, padding: '11px', cursor: 'pointer', fontSize: 14 }}>{saving ? '...' : 'Saxla'}</button>
              <button onClick={() => setEditingClient(null)} style={{ flex: 1, border: '1px solid #ddd', background: '#fff', borderRadius: 8, padding: '11px', cursor: 'pointer', fontSize: 14 }}>Ləğv et</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
export default TestimonialsAdmin;
