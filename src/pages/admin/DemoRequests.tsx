import { useState, useEffect } from 'react';
import api from '../../api/axiosInstance';
import toast from 'react-hot-toast';

interface DemoRequestItem {
  id: number;
  fullName: string;
  company?: string;
  field?: string;
  phone: string;
  email: string;
  comment?: string;
  adminAnswer?: string;
  isRead?: boolean;
}

const DemoRequests = () => {
  const [requests, setRequests] = useState<DemoRequestItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedId, setExpandedId] = useState<number | null>(null);
  const [answerMap, setAnswerMap] = useState<Record<number, string>>({});
  const [sending, setSending] = useState<number | null>(null);

  const fetchRequests = async () => {
    setLoading(true);
    try {
      const res = await api.get('/admin/demo-requests');
      const data = res.data?.data ?? res.data ?? [];
      setRequests(Array.isArray(data) ? data : []);
    } catch {
      toast.error('Yüklenmədi');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchRequests(); }, []);

  const toggleRow = (req: DemoRequestItem) => {
    if (expandedId === req.id) { setExpandedId(null); return; }
    setExpandedId(req.id);
    setAnswerMap(m => ({ ...m, [req.id]: req.adminAnswer ?? '' }));
  };

  const sendAnswer = async (id: number) => {
    const answer = answerMap[id]?.trim();
    if (!answer) { toast.error('Cavab yazın'); return; }
    setSending(id);
    try {
      await api.patch(`/admin/demo-requests/${id}/answer`, { answer });
      toast.success('Cavab göndərildi');
      setExpandedId(null);
      fetchRequests();
    } catch {
      toast.error('Göndərilmədi');
    } finally {
      setSending(null);
    }
  };

  return (
    <div>
      <style>{`
        .demo-row { cursor: pointer; }
        .demo-row:hover td { background: #faf8f5; }
        .status-dot-d { width: 8px; height: 8px; border-radius: 50%; display: inline-block; margin-right: 5px; }
      `}</style>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <h1 style={{ fontFamily: "'DM Serif Display', serif", fontSize: 28, color: '#111', fontWeight: 400 }}>
          Contact <em>Requests</em>
        </h1>
        <button onClick={fetchRequests} style={{ border: '1px solid #e0dbd4', background: '#fff', borderRadius: 8, padding: '7px 16px', fontSize: 13, cursor: 'pointer', color: '#555' }}>
          Yenilə
        </button>
      </div>

      <div style={{ background: '#fff', borderRadius: 16, border: '1px solid #e8e2da', overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
          <thead>
            <tr style={{ borderBottom: '1px solid #f0ebe4' }}>
              <th style={{ padding: '12px 16px', width: 32 }}></th>
              {['Name Surname', 'Company', 'Field', 'Email', 'Phone', 'Comment', 'Status'].map(h => (
                <th key={h} style={{ padding: '12px 16px', textAlign: 'left', color: '#999', fontWeight: 500, fontSize: 12 }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={8} style={{ padding: 40, textAlign: 'center', color: '#bbb' }}>Yüklənir...</td></tr>
            ) : requests.length === 0 ? (
              <tr><td colSpan={8} style={{ padding: 60, textAlign: 'center', color: '#bbb' }}>Demo sorğu yoxdur</td></tr>
            ) : requests.map(req => (
              <>
                <tr key={req.id} className="demo-row" onClick={() => toggleRow(req)}>
                  <td style={{ padding: '14px 8px 14px 16px' }}>
                    <span style={{ display: 'inline-block', fontSize: 10, color: '#bbb', transform: expandedId === req.id ? 'rotate(90deg)' : 'rotate(0)', transition: 'transform .2s', userSelect: 'none' }}>▶</span>
                  </td>
                  <td style={{ padding: '14px 16px', color: '#222', fontWeight: 500 }}>{req.fullName}</td>
                  <td style={{ padding: '14px 16px', color: '#555' }}>{req.company || '-'}</td>
                  <td style={{ padding: '14px 16px', color: '#555' }}>{req.field || '-'}</td>
                  <td style={{ padding: '14px 16px', color: '#555' }}>{req.email}</td>
                  <td style={{ padding: '14px 16px', color: '#555' }}>{req.phone}</td>
                  <td style={{ padding: '14px 16px', color: '#555', maxWidth: 160 }}>
                    <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', display: 'block' }}>{req.comment || '-'}</span>
                  </td>
                  <td style={{ padding: '14px 16px' }}>
                    <span className="status-dot-d" style={{ background: req.adminAnswer ? '#4ade80' : '#f59e0b' }}></span>
                    <span style={{ color: req.adminAnswer ? '#4ade80' : '#f59e0b', fontSize: 12 }}>{req.adminAnswer ? 'Cavablandı' : 'Gözləyir'}</span>
                  </td>
                </tr>
                {expandedId === req.id && (
                  <tr key={`${req.id}-exp`}>
                    <td colSpan={8} style={{ padding: 0 }}>
                      <div style={{ background: '#faf8f5', borderTop: '1px solid #f0ebe4', borderBottom: '1px solid #f0ebe4', padding: '20px 64px' }}>
                        {req.comment && (
                          <div style={{ marginBottom: 16 }}>
                            <span style={{ fontSize: 12, color: '#aaa', fontWeight: 500 }}>Comments </span>
                            <span style={{ fontSize: 13, color: '#444' }}>{req.comment}</span>
                          </div>
                        )}
                        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                          <span style={{ fontSize: 12, color: '#aaa', fontWeight: 500, minWidth: 60 }}>Answer </span>
                          <input
                            value={answerMap[req.id] ?? ''}
                            onChange={e => setAnswerMap(m => ({ ...m, [req.id]: e.target.value }))}
                            placeholder={req.adminAnswer || 'Write your answer...'}
                            style={{ flex: 1, border: 'none', borderBottom: '1px solid #ddd', background: 'transparent', padding: '6px 0', fontSize: 13, outline: 'none', fontFamily: 'inherit', color: '#333' }}
                          />
                          <button
                            onClick={e => { e.stopPropagation(); sendAnswer(req.id); }}
                            disabled={sending === req.id}
                            style={{ background: 'none', border: 'none', color: '#f87171', fontWeight: 600, fontSize: 13, cursor: 'pointer', padding: '4px 8px', flexShrink: 0 }}
                          >
                            {sending === req.id ? '...' : 'Send'}
                          </button>
                        </div>
                      </div>
                    </td>
                  </tr>
                )}
              </>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default DemoRequests;
