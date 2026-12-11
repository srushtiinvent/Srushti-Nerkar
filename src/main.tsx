import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import './styles.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

// Lift the loading screen once the app has rendered and fonts are in,
// kept up for at least ~1.2s so the page-flip reads, and never more than 3s.
const boot = document.getElementById('boot');
if (boot) {
  const minShow = new Promise((r) => setTimeout(r, Math.max(0, 1200 - performance.now())));
  const cap = new Promise((r) => setTimeout(r, 3000));
  Promise.race([Promise.all([document.fonts.ready, minShow]), cap]).then(() => {
    boot.classList.add('done');
    setTimeout(() => boot.remove(), 600);
  });
}
