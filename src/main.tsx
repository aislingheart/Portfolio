import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';

// Redirect legacy HashRouter URLs (e.g. /Portfolio/#/komorebi) cleanly before mount.
if (typeof window !== 'undefined' && window.location.hash.startsWith('#/')) {
  const base = import.meta.env.BASE_URL.replace(/\/$/, '');
  const cleanRoute = window.location.hash.slice(1);
  window.history.replaceState(null, '', `${base}${cleanRoute}`);
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
