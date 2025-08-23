// PWA Testing Helper - Add to your app temporarily
console.log('🧪 PWA Test Helper Loaded');

// PWA Detection
const isPWA = window.matchMedia('(display-mode: standalone)').matches || 
              window.navigator.standalone === true;
console.log('📱 PWA Mode:', isPWA);

// Viewport Info
console.log('📐 Viewport:', {
  width: window.innerWidth,
  height: window.innerHeight,
  devicePixelRatio: window.devicePixelRatio
});

// Safe Areas
const safeAreaTop = getComputedStyle(document.documentElement)
  .getPropertyValue('env(safe-area-inset-top)');
const safeAreaBottom = getComputedStyle(document.documentElement)
  .getPropertyValue('env(safe-area-inset-bottom)');

console.log('🛡️ Safe Areas:', {
  top: safeAreaTop,
  bottom: safeAreaBottom
});

// Device Info
console.log('📱 Device Info:', {
  userAgent: navigator.userAgent,
  platform: navigator.platform,
  touchPoints: navigator.maxTouchPoints
});

// Visual Test Function
window.testPWAFullscreen = () => {
  const body = document.body;
  const html = document.documentElement;
  
  console.log('📏 Element Heights:', {
    'window.innerHeight': window.innerHeight,
    'document.documentElement.clientHeight': html.clientHeight,
    'document.body.scrollHeight': body.scrollHeight,
    'document.body.offsetHeight': body.offsetHeight
  });
  
  const root = document.getElementById('root');
  if (root) {
    console.log('🏠 Root Element:', {
      'offsetHeight': root.offsetHeight,
      'scrollHeight': root.scrollHeight,
      'clientHeight': root.clientHeight,
      'computed height': getComputedStyle(root).height
    });
  }
};

// Run test after 2 seconds
setTimeout(() => {
  console.log('🔍 Running PWA fullscreen test...');
  window.testPWAFullscreen();
}, 2000);

// Orientation change test
window.addEventListener('orientationchange', () => {
  setTimeout(() => {
    console.log('🔄 Orientation changed');
    window.testPWAFullscreen();
  }, 500);
});
