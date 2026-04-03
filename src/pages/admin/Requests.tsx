import { useState, useEffect, Fragment } from 'react';
import api from '../../api/axiosInstance';
import toast from 'react-hot-toast';

interface RequestItem {
  id: number; nameSurname: string; company?: string; field?: string;
  email?: string; phone?: string; comment?: string; adminAnswer?: string;
  status: 'UNREAD' | 'READ'; createdAt: string;
}

const Requests = () => {
  const [requests, setRequests] = useState<RequestItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedId, setExpandedId] = useState<number | null>(null);
  const [answerMap, setAnswerMap] = useState<Record<number, string>>({});
  const [sending, setSending] = useState<number | null>(null);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [statusFilter, setStatusFilter] = useState('');
  const [search, setSearch] = useState('');
  const [searchInput, setSearchInput] = useState('');

  const fetchRequests = async (currentPage = page) => {
    setLoading(true);
    try {
      const params: Record<string, string | number> = { page: currentPage, size: 10 };
      if (search) params.search = search;
      if (statusFilter) params.status = statusFilter;
      const res = await api.get('/requests', { params });
      const data = res.data?.data;
      if (data?.content) {
        setRequests(data.content);
        setTotalPages(data.totalPages ?? 0);
      } else {
        setRequests(Array.isArray(data) ? data : []);
      }
    } catch { toast.error('Yüklənmədi'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchRequests(); }, [page, statusFilter, search]);

  const toggleRow = async (req: RequestItem) => {
    if (expandedId === req.id) { setExpandedId(null); return; }
    setExpandedId(req.id);
    setAnswerMap(m => ({ ...m, [req.id]: req.adminAnswer ?? '' }));
    if (req.status === 'UNREAD') {
      try { await api.patch(`/requests/${req.id}/read`); fetchRequests(); } catch {}
    }
  };

  const sendAnswer = async (id: number) => {
    const answer = answerMap[id]?.trim();
    if (!answer) { toast.error('Cavab yazın'); return; }
    setSending(id);
    try {
      await api.post(`/requests/${id}/answer`, { answer });
      toast.success('Cavab göndərildi');
      setExpandedId(null);
      fetchRequests();
    } catch { toast.error('Göndərilmədi'); }
    finally { setSending(null); }
  };

  const handleSearch = () => {
    setSearch(searchInput);
    setPage(0);
  };

  return (
    <div>
      <style>{`
        .req-row { cursor: pointer; }
        .req-row:hover td { background: #faf8f5; }
        .status-dot { width: 8px; height: 8px; border-radius: 50%; display: inline-block; margin-right: 6px; }
        .filter-select { border: 1.5px solid #e0dbd4; background: #fff; border-radius: 20px; padding: 6px 32px 6px 14px; font-size: 13px; cursor: pointer; outline: none; font-family: inherit; color: #444; -webkit-appearance: none; }
      `}</style>

      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <h1 style={{ fontFamily: "'DM Serif Display', serif", fontSize: 28, color: '#111', fontWeight: 400, fontStyle: 'italic' }}>Request list</h1>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ position: 'relative' }}>
            <select className="filter-select" value={statusFilter} onChange={e => { setStatusFilter(e.target.value); setPage(0); }}>
              <option value="">All</option>
              <option value="READ">Read</option>
              <option value="UNREAD">Unread</option>
            </select>
            <span style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', color: '#aaa', fontSize: 11, pointerEvents: 'none' }}>▾</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, background: '#fff', border: '1.5px solid #e0dbd4', borderRadius: 20, padding: '6px 14px' }}>
            <input
              value={searchInput}
              onChange={e => setSearchInput(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter') handleSearch(); }}
              placeholder="Search..."
              style={{ border: 'none', outline: 'none', fontSize: 13, color: '#333', width: 140, fontFamily: 'inherit', background: 'transparent' }}
            />
            <span style={{ fontSize: 12, color: '#bbb', cursor: 'pointer' }} onClick={handleSearch}>🔍</span>
          </div>
        </div>
      </div>

      {/* Table */}
      <div style={{ background: '#fff', borderRadius: 16, border: '1px solid #e8e2da', overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
          <thead>
            <tr style={{ borderBottom: '1px solid #f0ebe4' }}>
              <th style={{ padding: '12px 16px', textAlign: 'left', color: '#999', fontWeight: 500, width: 32 }}></th>
              {['Name Surname', 'Company', 'Field', 'Email', 'Phone', 'Comment', 'Status'].map(h => (
                <th key={h} style={{ padding: '12px 16px', textAlign: 'left', color: '#999', fontWeight: 500, fontSize: 12 }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={8} style={{ padding: 40, textAlign: 'center', color: '#bbb' }}>Yüklənir...</td></tr>
            ) : requests.length === 0 ? (
              <tr><td colSpan={8} style={{ padding: 60, textAlign: 'center', color: '#bbb' }}>Sorğu yoxdur</td></tr>
            ) : requests.map(req => (
              <Fragment key={req.id}>
                <tr className="req-row" onClick={() => toggleRow(req)}>
                  <td style={{ padding: '14px 8px 14px 16px' }}>
                    <span style={{ display: 'inline-block', fontSize: 10, color: '#bbb', transform: expandedId === req.id ? 'rotate(90deg)' : 'rotate(0)', transition: 'transform .2s', userSelect: 'none' }}>▶</span>
                  </td>
                  <td style={{ padding: '14px 16px', color: '#222', fontWeight: 500 }}>{req.nameSurname}</td>
                  <td style={{ padding: '14px 16px', color: '#555' }}>{req.company || '-'}</td>
                  <td style={{ padding: '14px 16px', color: '#555' }}>{req.field || '-'}</td>
                  <td style={{ padding: '14px 16px', color: '#555' }}>{req.email || '-'}</td>
                  <td style={{ padding: '14px 16px', color: '#555' }}>{req.phone || '-'}</td>
                  <td style={{ padding: '14px 16px', color: '#555', maxWidth: 180 }}>
                    <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', display: 'block' }}>{req.comment || '-'}</span>
                  </td>
                  <td style={{ padding: '14px 16px' }}>
                    <span className="status-dot" style={{ background: req.status === 'UNREAD' ? '#f87171' : '#4ade80' }}></span>
                    <span style={{ color: req.status === 'UNREAD' ? '#f87171' : '#4ade80', fontSize: 12 }}>{req.status === 'UNREAD' ? 'Unread' : 'Read'}</span>
                  </td>
                </tr>
                {expandedId === req.id && (
                  <tr>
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
                            onClick={e => e.stopPropagation()}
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
              </Fragment>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div style={{ display: 'flex', justifyContent: 'center', gap: 8, marginTop: 20 }}>
          <button disabled={page === 0} onClick={() => setPage(p => p - 1)} style={{ border: '1px solid #e0dbd4', background: '#fff', borderRadius: 8, padding: '6px 14px', cursor: 'pointer', fontSize: 13, opacity: page === 0 ? 0.4 : 1 }}>←</button>
          <span style={{ padding: '6px 14px', fontSize: 13, color: '#888' }}>{page + 1} / {totalPages}</span>
          <button disabled={page >= totalPages - 1} onClick={() => setPage(p => p + 1)} style={{ border: '1px solid #e0dbd4', background: '#fff', borderRadius: 8, padding: '6px 14px', cursor: 'pointer', fontSize: 13, opacity: page >= totalPages - 1 ? 0.4 : 1 }}>→</button>
        </div>
      )}
    </div>
  );
};

export default Requests;
