import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

// Design system — single entry point, never import any other .scss
import './styles/index.scss';

// Bootstrap Icons font
import 'bootstrap-icons/font/bootstrap-icons.css';

// Bootstrap JS bundle (Popper.js included) — required for:
//   navbar collapse (mobile), dropdowns, modals, tooltips
import 'bootstrap/dist/js/bootstrap.bundle.min.js';

import App from './App';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
