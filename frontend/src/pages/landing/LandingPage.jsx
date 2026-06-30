import { Link } from 'react-router-dom';
import styles from './LandingPage.module.css';

const FEATURES = [
  {
    icon: '🤖', bg: '#eff6ff',
    title: 'AI Business Assistant',
    desc: 'Ask anything about your business in plain English. Get instant answers on revenue, stock, and sales trends — powered by real data.',
  },
  {
    icon: '📦', bg: '#f0fdf4',
    title: 'Smart Inventory',
    desc: 'Track every product with real-time stock levels. Automatic low-stock alerts keep you from running out.',
  },
  {
    icon: '🧾', bg: '#fefce8',
    title: 'Sales Tracking',
    desc: 'Record every sale in seconds. Auto-generated invoices, payment status, and daily summaries built in.',
  },
  {
    icon: '👥', bg: '#fdf4ff',
    title: 'Customer Management',
    desc: 'Know your best customers by name. Track purchase history and total spending at a glance.',
  },
  {
    icon: '📊', bg: '#fff7ed',
    title: 'Business Reports',
    desc: 'Live dashboards with charts and KPIs. Compare months, spot trends, and make confident decisions.',
  },
  {
    icon: '👨‍💼', bg: '#f0f9ff',
    title: 'Team & Roles',
    desc: 'Assign roles to your staff — managers, cashiers, accountants. Everyone sees only what they need.',
  },
];

const BAR_HEIGHTS = [35, 52, 45, 68, 90, 72, 80, 65, 85, 70, 88, 100];

export default function LandingPage() {
  return (
    <div className={styles.page}>

      {/* ── Navbar ─────────────────────────────────────────────── */}
      <nav className={styles.nav}>
        <div className={styles.navInner}>
          <a href="#home" className={styles.navBrand}>
            <div className={styles.navLogo}>S</div>
            <span className={styles.navName}>SBI <span>Platform</span></span>
          </a>
          <ul className={styles.navLinks}>
            <li><a href="#features">Features</a></li>
            <li><a href="#how-it-works">How It Works</a></li>
            <li><a href="#contact">Contact</a></li>
          </ul>
          <div className={styles.navCta}>
            <Link to="/login" className={styles.btnOutline}>Sign In</Link>
            <Link to="/login" className={styles.btnPrimary}>Get Started</Link>
          </div>
        </div>
      </nav>

      {/* ── Hero ───────────────────────────────────────────────── */}
      <section className={styles.hero} id="home">
        <div className={styles.heroInner}>
          <div className={styles.heroBadge}>✦ AI-Powered · Bilingual · Multi-tenant</div>
          <h1 className={styles.heroTitle}>
            Run Your Business<br />
            with <span>Intelligence</span>
          </h1>
          <p className={styles.heroSub}>
            SBI is an all-in-one business intelligence platform built for small and medium enterprises.
            Manage inventory, track sales, serve customers, and get AI-driven insights — all from one dashboard.
          </p>
          <div className={styles.heroBtns}>
            <Link to="/login" className={styles.btnHeroPrimary}>
              Start Free Today
            </Link>
            <a href="#features" className={styles.btnHeroOutline}>
              Explore Features →
            </a>
          </div>

          {/* Dashboard Mockup */}
          <div className={styles.heroMockup}>
            <div className={styles.mockupBar}>
              <div className={styles.mockupDot} style={{ background: '#ef4444' }} />
              <div className={styles.mockupDot} style={{ background: '#f59e0b' }} />
              <div className={styles.mockupDot} style={{ background: '#22c55e' }} />
              <span className={styles.mockupTitle}>SBI — Dashboard</span>
            </div>
            <div className={styles.mockupKpis}>
              {[
                { label: 'Total Revenue', value: '$45,230', trend: '↑ 12%' },
                { label: 'Total Sales',   value: '1,284',   trend: '↑ 7%' },
                { label: 'Products',      value: '342',     trend: '↑ 3%' },
                { label: 'Customers',     value: '892',     trend: '↑ 18%' },
              ].map((k) => (
                <div key={k.label} className={styles.mockupKpi}>
                  <div className={styles.mockupKpiLabel}>{k.label}</div>
                  <div className={styles.mockupKpiValue}>{k.value}</div>
                  <div className={styles.mockupKpiTrend}>{k.trend} vs last month</div>
                </div>
              ))}
            </div>
            <div className={styles.mockupCharts}>
              <div className={styles.mockupChart}>
                <div className={styles.mockupChartTitle}>Sales Revenue — 2026</div>
                <div className={styles.mockupBars}>
                  {BAR_HEIGHTS.map((h, i) => (
                    <div
                      key={i}
                      className={styles.mockupBar1}
                      style={{
                        height: `${h}%`,
                        background: i === 5 ? '#3b82f6' : '#93c5fd',
                        opacity: i === 5 ? 1 : 0.65 + h / 350,
                      }}
                    />
                  ))}
                </div>
              </div>
              <div className={styles.mockupChart}>
                <div className={styles.mockupChartTitle}>Revenue Split</div>
                <div className={styles.mockupPieWrap}>
                  <div className={styles.mockupPie} />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Stats ──────────────────────────────────────────────── */}
      <section className={styles.stats}>
        <div className={styles.statsInner}>
          {[
            { num: '6+',   label: 'User Roles' },
            { num: '10+',  label: 'Business Modules' },
            { num: '2',    label: 'Languages — English & Somali' },
            { num: '24/7', label: 'Real-time Insights' },
          ].map((s) => (
            <div key={s.num} className={styles.statItem}>
              <div className={styles.statNum}>{s.num}</div>
              <div className={styles.statLabel}>{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ── Features ───────────────────────────────────────────── */}
      <section className={styles.features} id="features">
        <div className={styles.sectionHead}>
          <div className={styles.sectionBadge}>Features</div>
          <h2 className={styles.sectionTitle}>Everything your business needs</h2>
          <p className={styles.sectionSub}>
            From tracking your first product to analyzing a full year of sales — SBI has the tools to help you grow.
          </p>
        </div>
        <div className={styles.featureGrid}>
          {FEATURES.map((f) => (
            <div key={f.title} className={styles.featureCard}>
              <div className={styles.featureIcon} style={{ background: f.bg }}>
                {f.icon}
              </div>
              <h3 className={styles.featureTitle}>{f.title}</h3>
              <p className={styles.featureDesc}>{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── How it works ───────────────────────────────────────── */}
      <section className={styles.howItWorks} id="how-it-works">
        <div className={styles.sectionHead}>
          <div className={styles.sectionBadge}>How It Works</div>
          <h2 className={styles.sectionTitle}>Up and running in 3 steps</h2>
          <p className={styles.sectionSub}>
            No technical knowledge required. Get started in minutes.
          </p>
        </div>
        <div className={styles.stepsGrid}>
          {[
            {
              n: '1',
              title: 'Create your account',
              desc: 'Register your company, invite team members, and assign their roles. Takes under 5 minutes.',
            },
            {
              n: '2',
              title: 'Add your products',
              desc: 'Enter your products with prices and stock levels. The system begins tracking automatically.',
            },
            {
              n: '3',
              title: 'Watch your data grow',
              desc: 'Record sales, manage customers, and ask the AI assistant anything about your business performance.',
            },
          ].map((s) => (
            <div key={s.n} className={styles.step}>
              <div className={styles.stepNum}>{s.n}</div>
              <h3 className={styles.stepTitle}>{s.title}</h3>
              <p className={styles.stepDesc}>{s.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── CTA ────────────────────────────────────────────────── */}
      <section className={styles.cta} id="contact">
        <div className={styles.ctaInner}>
          <h2 className={styles.ctaTitle}>Ready to take control of your business?</h2>
          <p className={styles.ctaSub}>
            Join businesses already using SBI to make smarter decisions every day.
            <br />Start free — no credit card required.
          </p>
          <div className={styles.ctaBtns}>
            <Link to="/login" className={styles.btnCtaWhite}>
              Get Started Free
            </Link>
            <a href="mailto:techcapstone390@gmail.com" className={styles.btnCtaOutlineWhite}>
              Contact Us
            </a>
          </div>
        </div>
      </section>

      {/* ── Footer ─────────────────────────────────────────────── */}
      <footer className={styles.footer}>
        <div className={styles.footerInner}>
          <div className={styles.footerTop}>
            <div>
              <div className={styles.footerBrand}>
                <div className={styles.footerLogo}>S</div>
                <span className={styles.footerName}>SBI Platform</span>
              </div>
              <p className={styles.footerDesc}>
                AI-powered Business Intelligence SaaS for small and medium enterprises.
                Available in English and Somali.
              </p>
            </div>
            <div className={styles.footerCol}>
              <h4>Product</h4>
              <ul>
                <li><a href="#features">Features</a></li>
                <li><a href="#how-it-works">How It Works</a></li>
                <li><a href="/login">Dashboard</a></li>
              </ul>
            </div>
            <div className={styles.footerCol}>
              <h4>Modules</h4>
              <ul>
                <li><a href="#features">Inventory</a></li>
                <li><a href="#features">Sales</a></li>
                <li><a href="#features">AI Assistant</a></li>
                <li><a href="#features">Reports</a></li>
              </ul>
            </div>
            <div className={styles.footerCol}>
              <h4>Contact</h4>
              <ul>
                <li><a href="mailto:techcapstone390@gmail.com">Email Us</a></li>
                <li><a href="#how-it-works">Documentation</a></li>
                <li><a href="#contact">Support</a></li>
              </ul>
            </div>
          </div>
          <div className={styles.footerBottom}>
            <span>© 2026 SBI Platform — AI Business Intelligence</span>
            <div className={styles.footerBottomRight}>
              <a href="#">Privacy Policy</a>
              <a href="#">Terms of Service</a>
            </div>
          </div>
        </div>
      </footer>

    </div>
  );
}
