import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../../api/axiosInstance';

/* eslint-disable @typescript-eslint/no-explicit-any */
const Login = () => {
  const [email, setEmail] = useState('admin@webonly.com');
  const [password, setPassword] = useState('admin123');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const response = await api.post('/auth/login', { email, password });
      if (response.data.success) {
        const { accessToken, refreshToken } = response.data.data;
        localStorage.setItem('accessToken', accessToken);
        localStorage.setItem('refreshToken', refreshToken);
        toast.success('Giriş uğurlu oldu!');
        navigate('/admin/dashboard');
      } else {
        toast.error(response.data.message || 'Giriş alınmadı');
      }
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Backend ilə əlaqə qurula bilmədi');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', background: '#F5F0EB', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: "'DM Sans', 'Helvetica Neue', sans-serif" }}>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600&family=DM+Serif+Display:ital@0;1&display=swap'); * { box-sizing: border-box; }`}</style>
      <div style={{ width: '100%', maxWidth: 400 }}>
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
            <div style={{ background: '#1a1a1a', borderRadius: 8, padding: '6px 14px' }}>
              <span style={{ color: '#fff', fontFamily: "'DM Serif Display', serif", fontSize: 22 }}>Webonly</span>
            </div>
          </div>
          <p style={{ fontSize: 12, color: '#aaa' }}>Digital Web Studio</p>
        </div>
        <div style={{ background: '#fff', borderRadius: 20, padding: '36px 32px', border: '1px solid #e8e2da', boxShadow: '0 8px 32px rgba(0,0,0,0.06)' }}>
          <h2 style={{ fontFamily: "'DM Serif Display', serif", fontSize: 24, color: '#111', marginBottom: 6, fontWeight: 400 }}>Admin Giriş</h2>
          <p style={{ fontSize: 13, color: '#aaa', marginBottom: 28 }}>Panelə daxil olmaq üçün məlumatlarınızı daxil edin</p>
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            <div>
              <label style={{ fontSize: 12, color: '#888', fontWeight: 500, display: 'block', marginBottom: 6 }}>Email</label>
              <input type="email" value={email} onChange={e => setEmail(e.target.value)} required
                style={{ width: '100%', border: '1px solid #e8e2da', borderRadius: 10, padding: '12px 14px', fontSize: 14, outline: 'none', fontFamily: 'inherit', color: '#222' }}
                placeholder="admin@webonly.com" />
            </div>
            <div>
              <label style={{ fontSize: 12, color: '#888', fontWeight: 500, display: 'block', marginBottom: 6 }}>Şifrə</label>
              <input type="password" value={password} onChange={e => setPassword(e.target.value)} required
                style={{ width: '100%', border: '1px solid #e8e2da', borderRadius: 10, padding: '12px 14px', fontSize: 14, outline: 'none', fontFamily: 'inherit', color: '#222' }}
                placeholder="••••••••" />
            </div>
            <button type="submit" disabled={loading}
              style={{ background: '#1a1a1a', color: '#fff', border: 'none', borderRadius: 10, padding: '13px', fontSize: 14, fontWeight: 600, cursor: 'pointer', marginTop: 4 }}>
              {loading ? 'Giriş edilir...' : 'Daxil ol'}
            </button>
          </form>
          <p style={{ textAlign: 'center', fontSize: 11, color: '#ccc', marginTop: 20 }}>Test: admin@webonly.com / admin123</p>
        </div>
      </div>
    </div>
  );
};
export default Login;
