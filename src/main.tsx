import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import { initPWA } from './utils/pwa';
import './utils/clearLocalStorage'; // Auto-clear localStorage in development

// PWA Fullscreen Fix
const fixPWAViewport = () => {
  // Check if running as PWA
  const isPWA = window.matchMedia('(display-mode: standalone)').matches || 
                window.navigator.standalone === true || 
                document.referrer.includes('android-app://');
  
  if (isPWA) {
    console.log('PWA detected - applying aggressive fullscreen fixes');
    
    // Set CSS custom properties for 100% height
    const setFullHeight = () => {
      const vh = window.innerHeight * 0.01;
      document.documentElement.style.setProperty('--vh', `${vh}px`);
      
      // Aggressive viewport fixes
      document.documentElement.style.cssText = `
        height: 100vh !important;
        height: 100dvh !important;
        height: -webkit-fill-available !important;
        margin: 0 !important;
        padding: 0 !important;
        overflow: hidden !important;
        width: 100% !important;
        background: transparent !important;
      `;
      
      document.body.style.cssText = `
        height: 100vh !important;
        height: 100dvh !important;
        height: -webkit-fill-available !important;
        margin: 0 !important;
        padding: 0 !important;
        overflow: hidden !important;
        width: 100% !important;
        background: transparent !important;
      `;
      
      const root = document.getElementById('root');
      if (root) {
        root.style.cssText = `
          height: 100vh !important;
          height: 100dvh !important;
          height: -webkit-fill-available !important;
          width: 100% !important;
          margin: 0 !important;
          padding: 0 !important;
          display: flex !important;
          flex-direction: column !important;
          position: relative !important;
          top: 0 !important;
          left: 0 !important;
        `;
      }
      
      // Remove any status bar spacing
      const metaViewport = document.querySelector('meta[name="viewport"]');
      if (metaViewport) {
        metaViewport.setAttribute('content', 
          'width=device-width, initial-scale=1.0, maximum-scale=1.0, minimum-scale=1.0, viewport-fit=cover, user-scalable=no, shrink-to-fit=no'
        );
      }
    };
    
    // Apply immediately and on events
    setFullHeight();
    
    // Multiple event listeners to catch all cases
    window.addEventListener('resize', setFullHeight);
    window.addEventListener('orientationchange', () => {
      setTimeout(setFullHeight, 50);
      setTimeout(setFullHeight, 200);
      setTimeout(setFullHeight, 500);
    });
    
    // Also apply when page becomes visible (iOS app switching)
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) {
        setTimeout(setFullHeight, 100);
      }
    });
  }
};

// Initialize PWA after DOM is loaded
const initializePWA = () => {
  console.log('Initializing PWA...');
  fixPWAViewport();
  initPWA();
};

if (document.readyState === 'loading') {
  // DOM is still loading, wait for DOMContentLoaded
  document.addEventListener('DOMContentLoaded', initializePWA);
} else {
  // DOM is already loaded, initialize immediately
  initializePWA();
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
