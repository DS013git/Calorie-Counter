import { Link } from 'react-router-dom';

const features = [
  { icon: '🔥', bg: '#fff7ed', title: 'Calorie Tracking', desc: 'Log every meal and track your daily calorie intake with a beautiful dashboard and intuitive progress rings.' },
  { icon: '🥩', bg: '#eff6ff', title: 'Macro Goals',      desc: 'Set and monitor protein, carb, and fat targets personalised to your body, activity level, and fitness goal.' },
  { icon: '💧', bg: '#f0f9ff', title: 'Water Intake',     desc: 'Track daily hydration with quick-add buttons and stay on top of your fluid intake goals.' },
  { icon: '⚖️', bg: '#f0fdf4', title: 'Weight Tracker',   desc: 'Log your weight over time and visualise your progress with clear, interactive line charts.' },
  { icon: '📊', bg: '#fdf4ff', title: 'Analytics',        desc: 'Explore weekly nutrition trends, calorie bar charts, and macro distribution to spot patterns and improve habits.' },
  { icon: '🎯', bg: '#fefce8', title: 'Smart Goals',      desc: 'Goals are auto-calculated using the Mifflin–St Jeor equation from your personal stats — no guesswork needed.' },
];

export default function Home() {
  return (
    <div className="home-page">
      {/* Nav */}
      <nav style={{ borderBottom: '1px solid #e2e8f0', position: 'sticky', top: 0, background: '#fff', zIndex: 50 }}>
        <div className="home-nav">
          <div className="home-nav-logo">
            <div className="home-nav-logo-icon">🥗</div>
            Nutri<span>Track</span>
          </div>
          <div className="home-nav-links">
            <Link to="/login"  className="btn btn-ghost">Sign In</Link>
            <Link to="/signup" className="btn btn-primary">Get Started Free</Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section>
        <div className="hero">
          <div>
            <div className="hero-badge">✨ Free forever for students</div>
            <h1>
              Track Your <span>Nutrition</span><br />
              Reach Your Goals
            </h1>
            <p>
              NutriTrack makes healthy eating simple. Log meals, track macros, monitor water intake,
              and visualise your progress — all in one clean, intuitive app.
            </p>
            <div className="hero-actions">
              <Link to="/signup" className="btn btn-primary btn-lg">Start Tracking Free</Link>
              <Link to="/login"  className="btn btn-secondary btn-lg">Sign In</Link>
            </div>
            <div className="hero-stat-row">
              <div className="hero-stat"><div className="hero-stat-num">65+</div><div className="hero-stat-lbl">Foods in DB</div></div>
              <div className="hero-stat"><div className="hero-stat-num">6</div><div className="hero-stat-lbl">Feature Panels</div></div>
              <div className="hero-stat"><div className="hero-stat-num">100%</div><div className="hero-stat-lbl">Free to use</div></div>
            </div>
          </div>

          <div className="hero-img">
            <div style={{ textAlign: 'center', color: 'var(--primary)' }}>
              <div style={{ fontSize: '6rem', lineHeight: 1 }}>🥗</div>
              <p style={{ fontWeight: 700, fontSize: '1.25rem', marginTop: '1rem', color: 'var(--text)' }}>NutriTrack Dashboard</p>
              <p style={{ color: 'var(--text-muted)', fontSize: '.875rem', marginTop: '.5rem' }}>Calorie rings • Macro bars • Water tracker</p>
              <div style={{ display: 'flex', justifyContent: 'center', gap: '.5rem', marginTop: '1.25rem' }}>
                {['🔥 Calories', '💪 Protein', '💧 Water'].map((t) => (
                  <span key={t} style={{ background: 'white', padding: '.375rem .75rem', borderRadius: 20, fontSize: '.75rem', fontWeight: 600, color: 'var(--text)' }}>{t}</span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="features">
        <div className="features-inner">
          <h2>Everything you need to eat better</h2>
          <p className="features-sub">A complete nutrition tracking toolkit designed for students and fitness enthusiasts.</p>
          <div className="features-grid">
            {features.map((f) => (
              <div key={f.title} className="feature-card">
                <div className="feature-icon" style={{ background: f.bg }}>{f.icon}</div>
                <h3>{f.title}</h3>
                <p>{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section style={{ padding: '4rem 2rem', background: '#fff' }}>
        <div style={{ maxWidth: 1100, margin: '0 auto', textAlign: 'center' }}>
          <h2 style={{ fontSize: '2rem', fontWeight: 700, marginBottom: '.75rem' }}>Get started in 3 steps</h2>
          <p style={{ color: 'var(--text-2)', marginBottom: '3rem' }}>No complicated setup. Be tracking your nutrition in under 2 minutes.</p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '2rem' }}>
            {[
              { step: '1', icon: '👤', title: 'Create your profile', desc: 'Enter your age, height, weight, and fitness goal. We calculate your personalised calorie target.' },
              { step: '2', icon: '🍽️', title: 'Log your meals', desc: 'Search from 65+ common foods. Add to Breakfast, Lunch, Dinner, or Snacks instantly.' },
              { step: '3', icon: '📈', title: 'Track your progress', desc: 'View analytics, chart your weight over time, and stay hydrated with the water tracker.' },
            ].map((s) => (
              <div key={s.step} style={{ textAlign: 'center', padding: '1.5rem' }}>
                <div style={{ width: 56, height: 56, background: 'var(--primary-xlight)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1rem', fontSize: '1.5rem', border: '2px solid var(--primary-light)' }}>
                  {s.icon}
                </div>
                <div style={{ width: 28, height: 28, background: 'var(--primary)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto .75rem', color: '#fff', fontWeight: 700, fontSize: '.875rem' }}>{s.step}</div>
                <h3 style={{ fontWeight: 600, marginBottom: '.5rem' }}>{s.title}</h3>
                <p style={{ color: 'var(--text-2)', fontSize: '.875rem', lineHeight: 1.6 }}>{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="home-cta">
        <h2>Ready to transform your nutrition?</h2>
        <p>Join thousands of students who use NutriTrack to eat smarter and feel better.</p>
        <Link to="/signup" className="btn btn-white">Create Free Account →</Link>
      </section>

      {/* Footer */}
      <footer className="home-footer">
        <p>🥗 NutriTrack — Built as a college project · {new Date().getFullYear()}</p>
      </footer>
    </div>
  );
}
