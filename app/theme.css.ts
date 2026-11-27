// CSS-переменные дизайн-системы. Значения утверждаются с преподавателем,
// поэтому меняются только здесь — компоненты используют переменные.
export const themeCss = `
:root {
  --brand-primary: #2962FF;
  --brand-text: #1A1A1A;
  --brand-bg: #F5F7FA;

  /* производные оттенки */
  --brand-primary-strong: #1E4FD8;
  --brand-primary-soft: #E8EEFF;
  --brand-primary-muted: #C3D2FF;
  --surface: #FFFFFF;
  --surface-muted: #EEF2F7;
  --border: #E3E8F0;
  --text-secondary: #5C6472;
  --text-tertiary: #8A93A2;
  --accent-neutral: #7C8798;

  --radius-sm: 10px;
  --radius-md: 16px;
  --radius-lg: 24px;
  --radius-pill: 999px;

  --shadow-sm: 0 1px 2px rgba(26, 26, 26, 0.04), 0 2px 8px rgba(26, 26, 26, 0.04);
  --shadow-md: 0 2px 4px rgba(26, 26, 26, 0.03), 0 12px 32px rgba(41, 98, 255, 0.08);
  --shadow-lg: 0 4px 8px rgba(26, 26, 26, 0.04), 0 24px 56px rgba(26, 26, 26, 0.08);

  --container: 1160px;
  --section-y: 104px;
}

* { box-sizing: border-box; }

html, body {
  margin: 0;
  padding: 0;
}

body {
  background: var(--brand-bg);
  color: var(--brand-text);
  font-family: var(--font-inter), system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
  font-size: 16px;
  line-height: 1.6;
  -webkit-font-smoothing: antialiased;
  text-rendering: optimizeLegibility;
}

h1, h2, h3, h4, p { margin: 0; }
a { color: inherit; text-decoration: none; }
button { font-family: inherit; }
img, svg { display: block; }

.container {
  width: 100%;
  max-width: var(--container);
  margin: 0 auto;
  padding: 0 24px;
}

.section { padding: var(--section-y) 0; }
.section--tight { padding: 72px 0; }

.eyebrow {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  font-weight: 500;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--text-secondary);
}

.display {
  font-size: clamp(38px, 5.2vw, 64px);
  line-height: 1.06;
  letter-spacing: -0.03em;
  font-weight: 600;
}

.h2 {
  font-size: clamp(28px, 3.4vw, 40px);
  line-height: 1.16;
  letter-spacing: -0.02em;
  font-weight: 600;
}

.h3 {
  font-size: 20px;
  line-height: 1.35;
  letter-spacing: -0.01em;
  font-weight: 600;
}

.lead {
  font-size: 18px;
  line-height: 1.65;
  color: var(--text-secondary);
}

.muted { color: var(--text-secondary); }
.small { font-size: 14px; }

.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  height: 52px;
  padding: 0 26px;
  border-radius: var(--radius-pill);
  border: 1px solid transparent;
  font-size: 15px;
  font-weight: 550;
  cursor: pointer;
  transition: transform 0.18s ease, box-shadow 0.18s ease, background-color 0.18s ease, color 0.18s ease;
  white-space: nowrap;
}
.btn:focus-visible {
  outline: 2px solid var(--brand-primary);
  outline-offset: 3px;
}
.btn--primary {
  background: var(--brand-primary);
  color: #fff;
  box-shadow: 0 10px 24px rgba(41, 98, 255, 0.24);
}
.btn--primary:hover {
  background: var(--brand-primary-strong);
  transform: translateY(-1px);
  box-shadow: 0 14px 30px rgba(41, 98, 255, 0.28);
}
.btn--ghost {
  background: transparent;
  color: var(--brand-text);
  border-color: var(--border);
}
.btn--ghost:hover {
  background: var(--surface);
  border-color: var(--brand-primary-muted);
}
.btn--small { height: 44px; padding: 0 20px; font-size: 14px; }

.card {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-sm);
}

.chip {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 30px;
  padding: 0 12px;
  border-radius: var(--radius-pill);
  background: var(--brand-primary-soft);
  color: var(--brand-primary-strong);
  font-size: 12.5px;
  font-weight: 600;
  letter-spacing: 0.01em;
}

.divider {
  height: 1px;
  background: var(--border);
  border: 0;
  margin: 0;
}

@media (max-width: 768px) {
  :root { --section-y: 72px; }
  .container { padding: 0 18px; }
  .btn { width: 100%; }
}
`;
