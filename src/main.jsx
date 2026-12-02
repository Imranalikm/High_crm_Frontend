import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './shared/styles/index.css';
import App from './app/App.jsx';
import { captureReferralFromUrl } from './shared/features/auth/referral';

// Before the router redirects to the login page.
captureReferralFromUrl();

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
