import { useState, useEffect, useRef } from 'react';
import axios from 'axios';

const BASE = 'http://localhost:8080/api/v1';

interface TestimonialClient { id: number; header: string; description: string; logoPath?: string; imagePath?: string; }
interface SolutionPage { header: string; description: string; paymentCount?: number; userCount?: number; imagePath?: string; faqItems: { id: number; question: string; answer: string }[]; }
interface FeaturePage { header: string; sections: { id: number; title: string; items: { id: number; header: string; description: string }[]; imagePaths?: string[] }[]; }
interface ContactPage { header: string; description: string; phoneNumbers: string[]; emails: string[]; whatsappNumber?: string; instagramUrl?: string; address?: string; }

const Home = () => {
  const [testimonials, setTestimonials] = useState<TestimonialClient[]>([]);
  const [solution, setSolution] = useState<SolutionPage | null>(null);
  const [features, setFeatures] = useState<FeaturePage | null>(null);
  const [contact, setContact] = useState<ContactPage | null>(null);
  const [activeFaq, setActiveFaq] = useState<number | null>(null);
  const [activeSection, setActiveSection] = useState(0);
  const [slideIndex, setSlideIndex] = useState(0);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ fullName: '', company: '', field: '', phone: '', email: '', comment: '' });
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const sliderRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    axios.get(`${BASE}/testimonials/public`)
      .then(r => {
        const data = r.data?.data;
        if (data?.clients?.length) setTestimonials(data.clients);
        else if (Array.isArray(data)) setTestimonials(data);
      })
      .catch(e => console.error('Testimonials load error:', e));

    axios.get(`${BASE}/solutions/public`)
      .then(r => { if (r.data?.data) setSolution(r.data.data); })
      .catch(e => console.error('Solutions load error:', e));

    axios.get(`${BASE}/features/public`)
      .then(r => { if (r.data?.data) setFeatures(r.data.data); })
      .catch(e => console.error('Features load error:', e));

    axios.get(`${BASE}/contacts/public`)
      .then(r => { if (r.data?.data) setContact(r.data.data); })
      .catch(e => console.error('Contacts load error:', e));
  }, []);

  const submitForm = async (e: React.FormEvent) => {
    e.preventDefault();
    setSending(true);
    try {
      await axios.post(`${BASE}/public/demo-requests/send`, form);
      setSent(true);
      setForm({ fullName: '', company: '', field: '', phone: '', email: '', comment: '' });
      setTimeout(() => { setShowModal(false); setSent(false); }, 2500);
    } catch { alert('Xəta baş verdi.'); }
    finally { setSending(false); }
  };

  const prevSlide = () => setSlideIndex(i => Math.max(0, i - 1));
  const nextSlide = () => setSlideIndex(i => Math.min(testimonials.length - 1, i + 1));

  const fallbackFaqs = [
    { id: 1, question: 'Is the system suitable for hotels of all sizes?', answer: 'Yes. Our platform is designed to scale effortlessly — from boutique hotels to large multi-property operations.' },
    { id: 2, question: 'Can all departments use the system simultaneously?', answer: 'Absolutely. All modules are connected in real-time, enabling seamless cross-department collaboration.' },
    { id: 3, question: 'Is training or technical support provided?', answer: 'Yes. We provide full onboarding training and 24/7 technical support for all clients.' },
  ];
  const faqs = (solution?.faqItems?.length ?? 0) > 0 ? solution!.faqItems : fallbackFaqs;

  return (
    <div style={{ fontFamily: "'DM Sans', 'Helvetica Neue', sans-serif", background: '#F5F0EB', minHeight: '100vh' }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600&family=DM+Serif+Display:ital@0;1&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        .nav-link { color: #1a1a1a; text-decoration: none; font-size: 14px; font-weight: 400; transition: opacity .2s; }
        .nav-link:hover { opacity: .6; }
        .btn-book { background: #1a1a1a; color: #fff; border: none; padding: 10px 22px; border-radius: 8px; font-size: 14px; font-weight: 500; cursor: pointer; transition: background .2s; }
        .btn-book:hover { background: #333; }
        .tab-btn { border: 1.5px solid #d0cac4; background: #F5F0EB; color: #1a1a1a; padding: 8px 20px; border-radius: 20px; font-size: 13px; font-weight: 500; cursor: pointer; transition: all .2s; white-space: nowrap; }
        .tab-btn.active { background: #1a1a1a; color: #fff; border-color: #1a1a1a; }
        .tab-btn:not(.active):hover { background: #ece7e0; }
        .faq-btn { width: 100%; background: none; border: none; border-bottom: 1px solid #ddd8d2; padding: 18px 0; display: flex; justify-content: space-between; align-items: center; cursor: pointer; text-align: left; }
        .social-icon { width: 40px; height: 40px; border: 1.5px solid #555; border-radius: 50%; display: flex; align-items: center; justify-content: center; color: #1a1a1a; text-decoration: none; font-size: 16px; transition: all .2s; }
        .social-icon:hover { background: #1a1a1a; color: #fff; border-color: #1a1a1a; }
        .input-field { width: 100%; border: none; border-bottom: 1px solid #ccc; background: transparent; padding: 12px 0; font-size: 14px; outline: none; font-family: inherit; color: #1a1a1a; }
        .input-field::placeholder { color: #aaa; }
        .input-field:focus { border-bottom-color: #1a1a1a; }
        select.input-field { -webkit-appearance: none; cursor: pointer; }
        .slide-track { display: flex; transition: transform .4s ease; }
        .slide-card { min-width: calc(33.333% - 12px); margin-right: 18px; flex-shrink: 0; }
        @media(max-width: 768px) { .slide-card { min-width: calc(100% - 0px); } }
        .pill { display: inline-block; background: #e8e2da; border-radius: 20px; padding: 5px 14px; font-size: 12px; font-weight: 500; color: #555; margin-bottom: 8px; }
      `}</style>

      {/* NAVBAR */}
      <nav style={{ background: '#F5F0EB', borderBottom: '1px solid #e0dbd4', position: 'sticky', top: 0, zIndex: 100 }}>
        <div style={{ maxWidth: 1140, margin: '0 auto', padding: '0 24px', height: 64, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div style={{ background: '#1a1a1a', borderRadius: 8, padding: '4px 10px' }}>
              <span style={{ color: '#fff', fontFamily: "'DM Serif Display', serif", fontSize: 18, letterSpacing: -0.5 }}>Webonly</span>
            </div>
            <div style={{ fontSize: 10, color: '#888', lineHeight: 1.2, marginLeft: 2 }}>Digital Web<br />Studio</div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 32 }}>
            <a href="#solutions" className="nav-link">Solutions</a>
            <a href="#features" className="nav-link">Features</a>
            <a href="#testimonials" className="nav-link">Testimonials</a>
            <a href="#faq" className="nav-link">FAQ's</a>
            <a href="#contact" className="nav-link">Contact</a>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ width: 32, height: 32, background: '#e8e2da', borderRadius: 6, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14, cursor: 'pointer' }}>Eng</div>
            <button className="btn-book" onClick={() => setShowModal(true)}>Book a Demo</button>
          </div>
        </div>
      </nav>

      {/* HERO */}
      <section style={{ background: '#111', color: '#fff', position: 'relative', overflow: 'hidden', minHeight: 480 }}>
        <div style={{ maxWidth: 1140, margin: '0 auto', padding: '60px 24px', position: 'relative', zIndex: 2 }}>
          <div style={{ maxWidth: 700, margin: '0 auto', textAlign: 'center' }}>
            <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 32 }}>
              <div style={{ background: 'rgba(255,255,255,0.08)', backdropFilter: 'blur(10px)', borderRadius: 16, padding: '20px 40px', border: '1px solid rgba(255,255,255,0.12)', position: 'relative' }}>
                <div style={{ fontSize: 12, color: '#aaa', marginBottom: 8 }}>Dashboard Overview</div>
                <div style={{ display: 'flex', gap: 20, justifyContent: 'center' }}>
                  {[{ v: '34', c: '#4ade80' }, { v: '11.4 m', c: '#60a5fa' }, { v: '784', c: '#f59e0b' }, { v: '124', c: '#a78bfa' }].map((item, i) => (
                    <div key={i} style={{ textAlign: 'center' }}>
                      <div style={{ fontSize: 20, fontWeight: 700, color: item.c }}>{item.v}</div>
                      <div style={{ fontSize: 9, color: '#888', marginTop: 2 }}>metric</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            <h1 style={{ fontFamily: "'DM Serif Display', serif", fontSize: 52, lineHeight: 1.15, fontWeight: 400, marginBottom: 16 }}>
              Hotel ERP &<br />CRM System
            </h1>
          </div>
        </div>
        {/* Left social icons */}
        <div style={{ position: 'absolute', bottom: 32, left: 24, display: 'flex', gap: 10, zIndex: 3 }}>
          {['💬', '📷', '💼', '✈️'].map((icon, i) => (
            <a key={i} href="#" className="social-icon" style={{ borderColor: 'rgba(255,255,255,0.4)', color: '#fff' }}>{icon}</a>
          ))}
        </div>
      </section>

      {/* SOLUTIONS */}
      <section id="solutions" style={{ background: '#F5F0EB', padding: '80px 24px' }}>
        <div style={{ maxWidth: 1140, margin: '0 auto', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 60, alignItems: 'center' }}>
          <div>
            <h2 style={{ fontFamily: "'DM Serif Display', serif", fontSize: 38, lineHeight: 1.2, color: '#111', marginBottom: 24 }}>
              {solution?.header ?? <>All-in-One Solutions<br /><em>Built for Modern Hotels</em></>}
            </h2>
            <p style={{ fontSize: 15, color: '#555', lineHeight: 1.75, marginBottom: 32 }}>
              {solution?.description ?? 'From front desk operations to restaurant POS and inventory control, our unified platform connects every department into one powerful, real-time system — reducing costs, saving time, and elevating guest experiences.'}
            </p>
          </div>
          <div style={{ position: 'relative' }}>
            {solution?.imagePath ? (
              <img src={`http://localhost:8080${solution.imagePath}`} alt="System" style={{ width: '100%', borderRadius: 16, boxShadow: '0 24px 60px rgba(0,0,0,0.15)' }} />
            ) : (
              <div style={{ background: '#1a1a1a', borderRadius: 16, aspectRatio: '4/3', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 24px 60px rgba(0,0,0,0.2)' }}>
                <div style={{ textAlign: 'center', color: '#666' }}>
                  <div style={{ fontSize: 40, marginBottom: 8 }}>💻</div>
                  <div style={{ fontSize: 12 }}>System Preview</div>
                </div>
              </div>
            )}
            {/* Floating stats */}
            <div style={{ position: 'absolute', top: -20, left: -20, background: '#F5F0EB', borderRadius: 12, padding: '12px 18px', boxShadow: '0 8px 24px rgba(0,0,0,0.1)', display: 'flex', alignItems: 'center', gap: 10 }}>
              <span style={{ fontSize: 18 }}>💳</span>
              <div>
                <div style={{ fontSize: 10, color: '#888' }}>Payment</div>
                <div style={{ fontSize: 20, fontWeight: 700, color: '#111' }}>{solution?.paymentCount ?? 15}+</div>
              </div>
            </div>
            <div style={{ position: 'absolute', bottom: -16, right: -16, background: '#F5F0EB', borderRadius: 12, padding: '12px 18px', boxShadow: '0 8px 24px rgba(0,0,0,0.1)', display: 'flex', alignItems: 'center', gap: 10 }}>
              <span style={{ fontSize: 18 }}>👥</span>
              <div>
                <div style={{ fontSize: 10, color: '#888' }}>Users</div>
                <div style={{ fontSize: 20, fontWeight: 700, color: '#111' }}>{solution?.userCount ?? 50}+</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FEATURES */}
      {(() => {
        const fallbackSections = [
          { id: 1, title: 'Operations Management', items: [{ id: 1, header: 'Front Office', description: 'Efficiently manage guest arrivals, check-ins, check-outs, and reservations all from a single intuitive dashboard.' }, { id: 2, header: 'Front Cash', description: 'Process payments, manage billing, and track financial transactions quickly and accurately from one interface.' }, { id: 3, header: 'End of Day', description: 'Close daily operations smoothly, reconcile accounts, and generate comprehensive reports for management.' }, { id: 4, header: 'House Keeping', description: 'Streamline housekeeping tasks, track room status, and coordinate staff scheduling effectively.' }], imagePaths: [] },
          { id: 2, title: 'Finance & Administration', items: [{ id: 5, header: 'Accounting', description: 'Track and manage all financial records, invoices, and transactions seamlessly from a centralised system.' }, { id: 6, header: 'Purchasing', description: 'Handle supplier orders, payments, and procurement workflows efficiently to maintain smooth operations.' }, { id: 7, header: 'Warehouse', description: 'Monitor inventory, update stock levels, and generate detailed reports to optimise warehouse management.' }, { id: 8, header: 'Human Resources', description: 'Coordinate staff schedules, manage employee records, and oversee daily workforce activities effectively.' }], imagePaths: [] },
          { id: 3, title: 'Service Management', items: [{ id: 9, header: 'Restaurant', description: 'Track and manage all financial records, invoices, and transactions seamlessly from a centralised system.' }, { id: 10, header: 'Kitchen', description: 'Handle supplier orders, payments, and procurement workflows efficiently to maintain smooth operations.' }, { id: 11, header: 'SPA', description: 'Monitor inventory, update stock levels, and generate detailed reports to optimise warehouse management.' }, { id: 12, header: 'Hospital', description: 'Coordinate staff schedules, manage employee records, and oversee daily workforce activities effectively.' }], imagePaths: [] },
          { id: 4, title: 'Data & Control', items: [{ id: 13, header: 'Documents', description: 'Track and manage all financial records, invoices, and transactions seamlessly from a centralised system.' }, { id: 14, header: 'Reports', description: 'Coordinate staff schedules, manage employee records, and oversee daily workforce activities effectively.' }], imagePaths: [] },
        ];
        const sections = features?.sections?.length ? features.sections : fallbackSections;
        const currentSection = sections[activeSection] || sections[0];
        return (
          <section id="features" style={{ background: '#F5F0EB', padding: '0 24px 80px' }}>
            <div style={{ maxWidth: 1140, margin: '0 auto' }}>
              <div style={{ textAlign: 'center', marginBottom: 40 }}>
                <h2 style={{ fontFamily: "'DM Serif Display', serif", fontSize: 36, color: '#111', lineHeight: 1.2 }}>
                  {features?.header ?? <>One Platform.<br /><strong>Every Hotel Operation.</strong></>}
                </h2>
              </div>
              {/* Tabs */}
              <div style={{ display: 'flex', gap: 10, marginBottom: 40, flexWrap: 'wrap' }}>
                {sections.map((s, i) => (
                  <button key={s.id} className={`tab-btn ${activeSection === i ? 'active' : ''}`} onClick={() => setActiveSection(i)}>{s.title}</button>
                ))}
              </div>
              {currentSection && (
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 48, alignItems: 'start' }}>
                  <div>
                    <h3 style={{ fontFamily: "'DM Serif Display', serif", fontSize: 28, color: '#111', marginBottom: 28 }}>
                      {currentSection.title}
                    </h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
                      {currentSection.items.map(item => (
                        <div key={item.id} style={{ borderBottom: '1px solid #ddd8d2', paddingBottom: 20, marginBottom: 20 }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
                            <span style={{ fontSize: 18 }}>🏔️</span>
                            <span style={{ fontWeight: 600, fontSize: 15, color: '#111' }}>{item.header}</span>
                          </div>
                          <p style={{ fontSize: 13, color: '#777', lineHeight: 1.6, paddingLeft: 28 }}>{item.description}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div>
                    {currentSection.imagePaths?.length ? (
                      <img src={`http://localhost:8080${currentSection.imagePaths[0]}`} alt={currentSection.title} style={{ width: '100%', borderRadius: 14, background: '#111', boxShadow: '0 16px 48px rgba(0,0,0,0.15)' }} />
                    ) : (
                      <div style={{ background: '#111', borderRadius: 14, aspectRatio: '4/3', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 16px 48px rgba(0,0,0,0.15)' }}>
                        <div style={{ textAlign: 'center', color: '#555' }}>
                          <div style={{ fontSize: 32, marginBottom: 8 }}>🖥️</div>
                          <div style={{ fontSize: 12 }}>{currentSection.title}</div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </section>
        );
      })()}

      {/* STAY UPDATED CTA */}
      <section style={{ background: '#111', color: '#fff', padding: '60px 24px', borderRadius: '24px 24px 0 0', margin: '0 0' }}>
        <div style={{ maxWidth: 1140, margin: '0 auto', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 60, alignItems: 'center' }}>
          <div>
            <h2 style={{ fontFamily: "'DM Serif Display', serif", fontSize: 36, lineHeight: 1.2, marginBottom: 16 }}>
              Stay <em>Updated.</em><br />Stay <em>In Control.</em>
            </h2>
            <p style={{ color: '#aaa', fontSize: 14, lineHeight: 1.7, marginBottom: 28 }}>
              Get product updates, feature releases, and hospitality insights — straight to your inbox.
            </p>
            <div style={{ display: 'flex', gap: 12 }}>
              <button onClick={() => setShowModal(true)} style={{ background: 'transparent', border: '1.5px solid rgba(255,255,255,0.4)', color: '#fff', padding: '12px 24px', borderRadius: 8, fontSize: 14, cursor: 'pointer' }}>
                Get Request form
              </button>
              <button onClick={() => setShowModal(true)} className="btn-book">Book a <em>Demo</em></button>
            </div>
          </div>
          <div style={{ display: 'flex', justifyContent: 'center' }}>
            <div style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 16, padding: '24px', width: '100%', maxWidth: 360 }}>
              <div style={{ fontSize: 11, color: '#888', marginBottom: 12 }}>Dashboard Overview</div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', gap: 12 }}>
                {[{ v: '34', l: 'Rooms' }, { v: '11.4m', l: 'Revenue' }, { v: '784', l: 'Guests' }, { v: '124', l: 'Tasks' }].map((item, i) => (
                  <div key={i} style={{ textAlign: 'center' }}>
                    <div style={{ fontSize: 16, fontWeight: 700, color: '#4ade80' }}>{item.v}</div>
                    <div style={{ fontSize: 9, color: '#666', marginTop: 2 }}>{item.l}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section id="testimonials" style={{ background: '#F5F0EB', padding: '80px 24px' }}>
        <div style={{ maxWidth: 1140, margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: 48 }}>
            <h2 style={{ fontFamily: "'DM Serif Display', serif", fontSize: 34, color: '#111' }}>What <em style={{ color: '#888' }}>Our Clients</em> Say</h2>
            <p style={{ color: '#888', marginTop: 10, fontSize: 14 }}>Trusted by hotels and hospitality teams who rely on efficiency, clarity, and reliable daily operations.</p>
          </div>
          {testimonials.length > 0 ? (
            <>
              <div style={{ overflow: 'hidden', position: 'relative' }} ref={sliderRef}>
                <div className="slide-track" style={{ transform: `translateX(calc(-${slideIndex * (100 / 3)}% - ${slideIndex * 6}px))` }}>
                  {testimonials.map((t) => (
                    <div key={t.id} className="slide-card">
                      <div style={{ background: '#fff', borderRadius: 16, padding: '28px', border: '1px solid #e8e2da', height: '100%' }}>
                        {t.logoPath ? (
                          <img src={`http://localhost:8080${t.logoPath}`} alt="logo" style={{ height: 32, objectFit: 'contain', marginBottom: 20 }} />
                        ) : (
                          <div style={{ background: '#1a1a1a', borderRadius: 8, padding: '6px 12px', display: 'inline-flex', alignItems: 'center', gap: 6, marginBottom: 20 }}>
                            <span style={{ color: '#fff', fontFamily: "'DM Serif Display', serif", fontSize: 14 }}>Webonly</span>
                          </div>
                        )}
                        {t.imagePath && (
                          <img src={`http://localhost:8080${t.imagePath}`} alt={t.header} style={{ width: 44, height: 44, borderRadius: '50%', objectFit: 'cover', marginBottom: 14 }} />
                        )}
                        <p style={{ fontSize: 13, color: '#333', lineHeight: 1.7, marginBottom: 20, fontStyle: 'italic' }}>"{t.description}"</p>
                        <p style={{ fontSize: 12, color: '#888', fontWeight: 500 }}>{t.header}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 24 }}>
                <button onClick={prevSlide} disabled={slideIndex === 0} style={{ width: 40, height: 40, border: '1.5px solid #d0cac4', borderRadius: '50%', background: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: slideIndex === 0 ? 0.3 : 1, fontSize: 16 }}>←</button>
                <button onClick={nextSlide} disabled={slideIndex >= testimonials.length - 3} style={{ width: 40, height: 40, border: 'none', borderRadius: '50%', background: '#1a1a1a', color: '#fff', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: slideIndex >= testimonials.length - 3 ? 0.3 : 1, fontSize: 16 }}>→</button>
              </div>
            </>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 18 }}>
              {[{ name: 'General Manager, City Hotel', text: '"A complete operational upgrade for our hotel." Since switching to this system, our front desk and housekeeping teams work in perfect sync. Daily operations are faster, clearer, and far more reliable.' },
                { name: 'Operations Manager, Boutique Hotel', text: 'A complete operational upgrade for our hotel.' },
                { name: 'Operations Manager, Boutique Hotel', text: 'A complete operational upgrade for our hotel.' }].map((t, i) => (
                <div key={i} style={{ background: '#fff', borderRadius: 16, padding: 28, border: '1px solid #e8e2da' }}>
                  <div style={{ background: '#1a1a1a', borderRadius: 8, padding: '6px 12px', display: 'inline-block', marginBottom: 20 }}>
                    <span style={{ color: '#fff', fontFamily: "'DM Serif Display', serif", fontSize: 14 }}>Webonly</span>
                  </div>
                  {i === 1 && <div style={{ width: 44, height: 44, borderRadius: '50%', background: '#ddd', marginBottom: 14 }} />}
                  <p style={{ fontSize: 13, color: '#333', lineHeight: 1.7, marginBottom: 20, fontStyle: 'italic' }}>"{t.text}"</p>
                  <p style={{ fontSize: 12, color: '#888', fontWeight: 500 }}>{t.name}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" style={{ background: '#F5F0EB', padding: '0 24px 80px' }}>
        <div style={{ maxWidth: 1140, margin: '0 auto', display: 'grid', gridTemplateColumns: '300px 1fr', gap: 80 }}>
          <div>
            <h2 style={{ fontFamily: "'DM Serif Display', serif", fontSize: 30, color: '#111', marginBottom: 12 }}>FAQ's</h2>
            <p style={{ fontSize: 14, color: '#777', lineHeight: 1.7, marginBottom: 28 }}>Find quick answers to the most common questions about our hotel CRM & ERP system.</p>
            <button onClick={() => setShowModal(true)} style={{ border: '1.5px solid #d0cac4', background: 'none', padding: '10px 20px', borderRadius: 8, fontSize: 14, cursor: 'pointer', color: '#333' }}>Need More Help?</button>
          </div>
          <div style={{ paddingTop: 8 }}>
            {faqs.map(faq => (
              <div key={faq.id}>
                <button className="faq-btn" onClick={() => setActiveFaq(activeFaq === faq.id ? null : faq.id)}>
                  <span style={{ fontSize: 14, color: '#222', fontWeight: 500 }}>{faq.question}</span>
                  <span style={{ width: 24, height: 24, border: '1.5px solid #ccc', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14, color: '#888', flexShrink: 0 }}>
                    {activeFaq === faq.id ? '−' : '+'}
                  </span>
                </button>
                {activeFaq === faq.id && (
                  <div style={{ padding: '12px 0 20px', fontSize: 14, color: '#666', lineHeight: 1.7, borderBottom: '1px solid #ddd8d2' }}>
                    {faq.answer}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer id="contact" style={{ background: '#F5F0EB', borderTop: '1px solid #e0dbd4', padding: '48px 24px' }}>
        <div style={{ maxWidth: 1140, margin: '0 auto', display: 'grid', gridTemplateColumns: '1fr auto 1fr', gap: 40, alignItems: 'start' }}>
          <div>
            <p style={{ fontSize: 12, color: '#888', fontWeight: 600, marginBottom: 16, textTransform: 'uppercase', letterSpacing: 1 }}>Quickly Links</p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {['Solutions', 'Features', 'Testimonials', "FAQ's", 'Contact'].map(l => (
                <a key={l} href={`#${l.toLowerCase().replace("'s", '')}`} style={{ color: '#555', textDecoration: 'none', fontSize: 14 }}>{l}</a>
              ))}
            </div>
          </div>
          <div style={{ textAlign: 'center' }}>
            <div style={{ marginBottom: 16 }}>
              <div style={{ background: '#1a1a1a', borderRadius: 8, padding: '8px 16px', display: 'inline-block', marginBottom: 4 }}>
                <span style={{ color: '#fff', fontFamily: "'DM Serif Display', serif", fontSize: 22 }}>Webonly</span>
              </div>
              <div style={{ fontSize: 11, color: '#aaa' }}>Digital Web Studio</div>
            </div>
            <p style={{ fontSize: 12, color: '#999', marginBottom: 16 }}>Follow us</p>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'center' }}>
              {['💬', '📷', '💼', '✈️', 'f'].map((s, i) => (
                <a key={i} href="#" className="social-icon" style={{ width: 32, height: 32, fontSize: 13 }}>{s}</a>
              ))}
            </div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <p style={{ fontSize: 12, color: '#888', fontWeight: 600, marginBottom: 16, textTransform: 'uppercase', letterSpacing: 1 }}>Contact Us</p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, alignItems: 'flex-end' }}>
              <a href={`tel:${contact?.phoneNumbers?.[0] ?? '+994507030302'}`} style={{ color: '#555', textDecoration: 'none', fontSize: 14 }}>
                📞 {contact?.phoneNumbers?.[0] ?? '+994 50 703 03 02'}
              </a>
              <span style={{ color: '#555', fontSize: 14 }}>📍 {contact?.address ?? 'Nadir Əliyev 9, Bakı, Azərbaycan'}</span>
              <a href={`mailto:${contact?.emails?.[0] ?? 'info@webonly.com'}`} style={{ color: '#555', textDecoration: 'none', fontSize: 14 }}>
                🔗 {contact?.emails?.[0] ?? 'info@webonly.com'}
              </a>
            </div>
          </div>
        </div>
      </footer>

      {/* REQUEST MODAL */}
      {showModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 200, padding: 24 }}>
          <div style={{ background: '#fff', borderRadius: 20, overflow: 'hidden', width: '100%', maxWidth: 680, boxShadow: '0 32px 80px rgba(0,0,0,0.25)', display: 'grid', gridTemplateColumns: '1fr 1fr' }}>
            {/* Left visual */}
            <div style={{ background: '#f0ebe4', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 32, position: 'relative' }}>
              <div style={{ background: '#1a1a1a', borderRadius: 12, padding: 16, width: '100%' }}>
                <div style={{ fontSize: 9, color: '#666', marginBottom: 8 }}>Dashboard Overview</div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                  {['34', '11.4m', '784', '124'].map((v, i) => (
                    <div key={i} style={{ textAlign: 'center', background: 'rgba(255,255,255,0.05)', borderRadius: 6, padding: '8px 4px' }}>
                      <div style={{ fontSize: 16, fontWeight: 700, color: '#4ade80' }}>{v}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            {/* Right form */}
            {sent ? (
              <div style={{ padding: 40, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center' }}>
                <div style={{ fontSize: 48, marginBottom: 16 }}>✅</div>
                <h3 style={{ fontFamily: "'DM Serif Display', serif", fontSize: 22 }}>Sorğunuz qəbul edildi!</h3>
                <p style={{ color: '#888', fontSize: 14, marginTop: 8 }}>Tezliklə sizinlə əlaqə quracağıq.</p>
              </div>
            ) : (
              <div style={{ padding: '32px 32px 32px 24px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
                  <h2 style={{ fontFamily: "'DM Serif Display', serif", fontSize: 22, color: '#111' }}>Request</h2>
                  <button onClick={() => setShowModal(false)} style={{ background: 'none', border: 'none', fontSize: 20, cursor: 'pointer', color: '#888' }}>×</button>
                </div>
                <form onSubmit={submitForm} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                  <div style={{ position: 'relative' }}>
                    <input placeholder="Name Surname" required className="input-field" value={form.fullName} onChange={e => setForm({ ...form, fullName: e.target.value })} />
                    <span style={{ position: 'absolute', right: 0, bottom: 12, color: '#ccc', fontSize: 16 }}>👤</span>
                  </div>
                  <div style={{ position: 'relative' }}>
                    <input placeholder="Company" className="input-field" value={form.company} onChange={e => setForm({ ...form, company: e.target.value })} />
                    <span style={{ position: 'absolute', right: 0, bottom: 12, color: '#ccc', fontSize: 16 }}>🏢</span>
                  </div>
                  <div style={{ position: 'relative' }}>
                    <select className="input-field" value={form.field} onChange={e => setForm({ ...form, field: e.target.value })}>
                      <option value="">Field</option>
                      <option value="HOTEL">Hotel</option>
                      <option value="RESTAURANT">Restaurant</option>
                      <option value="RETAIL">Retail</option>
                      <option value="SPA_WELLNESS">SPA / Wellness</option>
                      <option value="OTHER">Other</option>
                    </select>
                    <span style={{ position: 'absolute', right: 0, bottom: 12, color: '#ccc', fontSize: 12 }}>▾</span>
                  </div>
                  <div style={{ position: 'relative' }}>
                    <input placeholder="Phone" required className="input-field" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} />
                    <span style={{ position: 'absolute', right: 0, bottom: 12, color: '#ccc', fontSize: 16 }}>📞</span>
                  </div>
                  <div style={{ position: 'relative' }}>
                    <input placeholder="Email" type="email" required className="input-field" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} />
                    <span style={{ position: 'absolute', right: 0, bottom: 12, color: '#ccc', fontSize: 16 }}>✉️</span>
                  </div>
                  <div style={{ position: 'relative' }}>
                    <input placeholder="Comment" className="input-field" value={form.comment} onChange={e => setForm({ ...form, comment: e.target.value })} />
                    <span style={{ position: 'absolute', right: 0, bottom: 12, color: '#ccc', fontSize: 16 }}>💬</span>
                  </div>
                  <div style={{ display: 'flex', gap: 10, marginTop: 8 }}>
                    <button type="button" onClick={() => setShowModal(false)} style={{ flex: 1, border: '1.5px solid #ddd', background: 'none', padding: '12px', borderRadius: 8, fontSize: 14, cursor: 'pointer' }}>Cancel</button>
                    <button type="submit" disabled={sending} style={{ flex: 1, background: '#1a1a1a', color: '#fff', border: 'none', padding: '12px', borderRadius: 8, fontSize: 14, fontWeight: 600, cursor: 'pointer' }}>{sending ? '...' : 'Send'}</button>
                  </div>
                </form>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default Home;
