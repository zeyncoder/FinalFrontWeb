import { useEffect, useState } from 'react';
import api from '../../api/axiosInstance';
import toast from 'react-hot-toast';

interface MonthlyPoint { month: string; requestCount: number; sentCount: number; }
interface CountryPoint { country: string; percentage: number; }
interface Stats { totalRequests: number; unreadRequests: number; readRequests: number; sentRequests: number; monthlyStats: MonthlyPoint[]; countryStats: CountryPoint[]; }
interface RecentRequest { id: number; nameSurname: string; company?: string; field?: string; email?: string; phone?: string; comment?: string; status: 'UNREAD' | 'READ'; createdAt: string; }

const Dashboard = () => {
  const [stats, setStats] = useState<Stats | null>(null);
  const [recent, setRecent] = useState<RecentRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [sortOrder, setSortOrder] = useState('Başlanğıc (A-Z)');

  useEffect(() => {
    Promise.all([
      api.get('/dashboard/stats'),
      api.get('/dashboard/recent-requests?limit=5'),
    ]).then(([s, r]) => {
      setStats(s.data?.data ?? null);
      setRecent(r.data?.data ?? []);
    }).catch(() => toast.error('Yüklənmədi')).finally(() => setLoading(false));
  }, []);

  // Build SVG sparkline from monthly data
  const buildPath = (data: MonthlyPoint[], key: 'requestCount' | 'sentCount') => {
    if (!data || data.length < 2) return '';
    const max = Math.max(...data.map(d => d[key]), 1);
    const W = 400, H = 80;
    return data.map((d, i) => {
      const x = (i / (data.length - 1)) * W;
      const y = H - (d[key] / max) * H * 0.9;
      return `${i === 0 ? 'M' : 'L'} ${x} ${y}`;
    }).join(' ');
  };

  const months = stats?.monthlyStats ?? [];
  const countries = stats?.countryStats ?? [{ country: 'Azərbaycan', percentage: 59 }, { country: 'Turkey', percentage: 45 }, { country: 'Russian', percentage: 26 }];

  return (
    <div>
      <style>{`
        .dash-card { background: #fff; border: 1px solid #e8e2da; border-radius: 14px; overflow: hidden; }
        .sort-select { border: 1.5px solid #e0dbd4; background: #fff; border-radius: 20px; padding: 6px 28px 6px 12px; font-size: 12px; cursor: pointer; outline: none; font-family: inherit; color: #444; -webkit-appearance: none; }
        .req-status-dot { width: 8px; height: 8px; border-radius: 50%; display: inline-block; margin-right: 4px; }
      `}</style>

      <h2 style={{ fontFamily: "'DM Serif Display', serif", fontSize: 22, color: '#111', marginBottom: 24, fontWeight: 400 }}>
        Welcome in, <em>User</em>
      </h2>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 20 }}>
        {/* Line Chart */}
        <div className="dash-card" style={{ padding: 24 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
            <div>
              <p style={{ fontSize: 13, color: '#111', fontWeight: 500 }}>My Progress</p>
              <p style={{ fontSize: 11, color: '#aaa', marginTop: 2 }}>Request</p>
            </div>
            <div style={{ position: 'relative' }}>
              <select className="sort-select" defaultValue="Week">
                <option>Week</option><option>Month</option><option>Year</option>
              </select>
              <span style={{ position: 'absolute', right: 8, top: '50%', transform: 'translateY(-50%)', color: '#aaa', fontSize: 10, pointerEvents: 'none' }}>▾</span>
            </div>
          </div>
          <div style={{ background: '#1a1a1a', borderRadius: 12, padding: '20px 20px 12px', position: 'relative' }}>
            {months.length >= 2 ? (
              <svg viewBox="0 0 400 90" style={{ width: '100%', overflow: 'visible' }}>
                {/* Grid lines */}
                {[0, 30, 60, 90].map(y => <line key={y} x1="0" y1={y} x2="400" y2={y} stroke="rgba(255,255,255,0.05)" strokeWidth="1" />)}
                {/* Sent path */}
                <path d={buildPath(months, 'sentCount')} fill="none" stroke="rgba(74,222,128,0.5)" strokeWidth="2" strokeDasharray="4,4" />
                {/* Request path */}
                <path d={buildPath(months, 'requestCount')} fill="none" stroke="#4ade80" strokeWidth="2.5" />
                {/* Dots */}
                {months.map((d, i) => {
                  const max = Math.max(...months.map(m => m.requestCount), 1);
                  const x = (i / (months.length - 1)) * 400;
                  const y = 80 - (d.requestCount / max) * 80 * 0.9;
                  return <circle key={i} cx={x} cy={y} r="4" fill="#4ade80" />;
                })}
              </svg>
            ) : (
              <div style={{ height: 80, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#444', fontSize: 12 }}>Məlumat yoxdur</div>
            )}
            <div style={{ display: 'flex', gap: 16, marginTop: 8 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11, color: '#888' }}>
                <div style={{ width: 20, height: 2, background: '#4ade80', borderRadius: 1 }}></div>
                Request <strong style={{ color: '#ccc', marginLeft: 2 }}>{stats?.totalRequests ?? 49}</strong>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11, color: '#888' }}>
                <div style={{ width: 20, height: 2, background: 'rgba(74,222,128,0.5)', borderRadius: 1, borderTop: '2px dashed rgba(74,222,128,0.5)' }}></div>
                Sen Request <strong style={{ color: '#ccc', marginLeft: 2 }}>{stats?.sentRequests ?? 32}</strong>
              </div>
            </div>
          </div>
          {/* Month labels */}
          {months.length > 0 && (
            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 8, padding: '0 4px' }}>
              {months.map((m, i) => <span key={i} style={{ fontSize: 10, color: '#bbb' }}>{m.month?.slice(0, 3)}</span>)}
            </div>
          )}
        </div>

        {/* World Map / Country Stats */}
        <div className="dash-card" style={{ padding: 24 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
            <div>
              <p style={{ fontSize: 13, color: '#111', fontWeight: 500 }}>My Progress</p>
              <p style={{ fontSize: 11, color: '#aaa', marginTop: 2 }}>Request</p>
            </div>
            <div style={{ position: 'relative' }}>
              <select className="sort-select" defaultValue="International">
                <option>International</option><option>Local</option>
              </select>
              <span style={{ position: 'absolute', right: 8, top: '50%', transform: 'translateY(-50%)', color: '#aaa', fontSize: 10, pointerEvents: 'none' }}>▾</span>
            </div>
          </div>
          {/* World map placeholder */}
          <div style={{ background: '#1a1a1a', borderRadius: 12, padding: 20, marginBottom: 16, display: 'flex', alignItems: 'center', justifyContent: 'center', height: 100 }}>
            <div style={{ fontSize: 11, color: '#444', textAlign: 'center' }}>
              🌍<br /><span style={{ color: '#666' }}>World Map</span>
            </div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {countries.map((c, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <div style={{ width: 6, height: 6, borderRadius: '50%', background: ['#4ade80', '#60a5fa', '#f59e0b'][i] || '#aaa', flexShrink: 0 }}></div>
                <span style={{ fontSize: 12, color: '#555', flex: 1 }}>{c.country}</span>
                <div style={{ flex: 2, background: '#f0ebe4', borderRadius: 4, height: 4 }}>
                  <div style={{ width: `${c.percentage}%`, background: ['#4ade80', '#60a5fa', '#f59e0b'][i] || '#aaa', height: '100%', borderRadius: 4 }}></div>
                </div>
                <span style={{ fontSize: 12, color: '#888', minWidth: 32, textAlign: 'right' }}>{c.percentage}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Request List */}
      <div className="dash-card">
        <div style={{ padding: '18px 24px', borderBottom: '1px solid #f0ebe4', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <p style={{ fontSize: 15, color: '#111', fontWeight: 500 }}>Recently <em style={{ fontFamily: "'DM Serif Display', serif", fontStyle: 'italic' }}>Request list</em></p>
          <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
            <div style={{ position: 'relative' }}>
              <select className="sort-select" value={sortOrder} onChange={e => setSortOrder(e.target.value)}>
                <option>Başlanğıc (A-Z)</option>
                <option>Tarix (Yeni)</option>
                <option>Tarix (Köhnə)</option>
              </select>
              <span style={{ position: 'absolute', right: 8, top: '50%', transform: 'translateY(-50%)', color: '#aaa', fontSize: 10, pointerEvents: 'none' }}>▾</span>
            </div>
            <span style={{ color: '#ccc', fontSize: 14 }}>🔍</span>
          </div>
        </div>
        {loading ? (
          <div style={{ padding: 40, textAlign: 'center', color: '#ccc' }}>Yüklənir...</div>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
            <thead>
              <tr style={{ borderBottom: '1px solid #f5f0eb' }}>
                {['Name Surname', 'Company', 'Field', 'Email', 'Phone', 'Comment', 'Status'].map(h => (
                  <th key={h} style={{ padding: '10px 20px', textAlign: 'left', color: '#bbb', fontWeight: 400, fontSize: 12 }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {recent.length === 0 ? (
                <tr><td colSpan={7} style={{ padding: 32, textAlign: 'center', color: '#ccc' }}>Son sorğu yoxdur</td></tr>
              ) : recent.map(r => (
                <tr key={r.id} style={{ borderBottom: '1px solid #f8f5f1' }}>
                  <td style={{ padding: '12px 20px', color: '#333', fontWeight: 500 }}>{r.nameSurname}</td>
                  <td style={{ padding: '12px 20px', color: '#666' }}>{r.company || '-'}</td>
                  <td style={{ padding: '12px 20px', color: '#666' }}>{r.field || '-'}</td>
                  <td style={{ padding: '12px 20px', color: '#666' }}>{r.email || '-'}</td>
                  <td style={{ padding: '12px 20px', color: '#666' }}>{r.phone || '-'}</td>
                  <td style={{ padding: '12px 20px', color: '#666', maxWidth: 140 }}>
                    <span style={{ display: 'block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{r.comment || '-'}</span>
                  </td>
                  <td style={{ padding: '12px 20px' }}>
                    <span>
                      <span className="req-status-dot" style={{ background: r.status === 'UNREAD' ? '#f87171' : '#4ade80' }}></span>
                      <span style={{ color: r.status === 'UNREAD' ? '#f87171' : '#4ade80', fontSize: 12 }}>{r.status === 'UNREAD' ? 'Unread' : 'Read'}</span>
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
