const CACHE_NAME = 'oms-bot-ui-v1.0.1';
const STATIC_CACHE = 'oms-static-v1.0.1';
const DYNAMIC_CACHE = 'oms-dynamic-v1.0.1';

// Configuration for route handling
const ROUTE_CONFIG = {
  // File extensions that should be treated as static assets
  staticExtensions: ['js', 'css', 'png', 'jpg', 'jpeg', 'gif', 'svg', 'ico', 'woff', 'woff2', 'ttf', 'eot', 'map'],
  // Paths that should be treated as API routes
  apiPaths: ['/api/', '/local-api/', '/uniware-api/'],
  // Paths that should always be treated as static (optional)
  staticPaths: ['/manifest.json', '/favicon.svg'],
  // Paths that should always be treated as SPA routes (optional)
  spaPaths: ['/login', '/dashboard', '/settings']
};

// Environment-specific configuration
const ENV_CONFIG = {
  // Development: More aggressive caching for faster development
  development: {
    apiCacheStrategy: 'network-first',
    staticCacheStrategy: 'cache-first',
    cacheDuration: 5 * 60 * 1000, // 5 minutes
  },
  // Production: More conservative caching for reliability
  production: {
    apiCacheStrategy: 'network-first',
    staticCacheStrategy: 'cache-first', 
    cacheDuration: 60 * 60 * 1000, // 1 hour
  }
};

// Detect environment (you can customize this based on your needs)
const isDevelopment = self.location.hostname === 'localhost' || 
                     self.location.hostname.includes('127.0.0.1') ||
                     self.location.hostname.includes('ngrok');
const currentEnv = isDevelopment ? 'development' : 'production';

// Helper function to check if a path is a static asset
function isStaticAsset(pathname) {
  // Check static paths first
  if (ROUTE_CONFIG.staticPaths.includes(pathname)) {
    return true;
  }
  
  // Check file extensions
  const extension = pathname.split('.').pop()?.toLowerCase();
  return ROUTE_CONFIG.staticExtensions.includes(extension);
}

// Helper function to check if a path is an API route
function isApiRoute(pathname) {
  return ROUTE_CONFIG.apiPaths.some(apiPath => pathname.startsWith(apiPath));
}

// Helper function to check if a path is an SPA route
function isSpaRoute(pathname) {
  // Check explicit SPA paths
  if (ROUTE_CONFIG.spaPaths.includes(pathname)) {
    return true;
  }
  
  // If it's not a static asset and not an API route, it's an SPA route
  return !isStaticAsset(pathname) && !isApiRoute(pathname);
}

// Files to cache immediately
const STATIC_FILES = [
  '/',
  '/index.html',
  '/manifest.json',
  '/favicon.svg',
  '/uniware.svg',
  '/icons/icon-192x192.svg',
  '/icons/icon-512x512.svg'
];

// Ensure SVG files are always served with correct content type
const SVG_CONTENT_TYPE = 'image/svg+xml';

// Install event - cache static files
self.addEventListener('install', (event) => {
  console.log('Service Worker: Installing...');
  event.waitUntil(
    caches.open(STATIC_CACHE)
      .then((cache) => {
        console.log('Service Worker: Caching static files');
        return cache.addAll(STATIC_FILES);
      })
      .then(() => {
        console.log('Service Worker: Static files cached');
        return self.skipWaiting();
      })
      .catch((error) => {
        console.error('Service Worker: Error caching static files', error);
      })
  );
});

// Activate event - clean up old caches
self.addEventListener('activate', (event) => {
  console.log('Service Worker: Activating...');
  event.waitUntil(
    caches.keys()
      .then((cacheNames) => {
        return Promise.all(
          cacheNames.map((cacheName) => {
            if (cacheName !== STATIC_CACHE && cacheName !== DYNAMIC_CACHE) {
              console.log('Service Worker: Deleting old cache', cacheName);
              return caches.delete(cacheName);
            }
          })
        );
      })
      .then(() => {
        console.log('Service Worker: Activated');
        return self.clients.claim();
      })
  );
});

// Fetch event - serve from cache, fallback to network
self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);

  // Skip non-GET requests
  if (request.method !== 'GET') {
    return;
  }

  // Skip chrome-extension and other non-http requests
  if (!url.protocol.startsWith('http')) {
    return;
  }

  // Handle API requests differently
  if (url.pathname.startsWith('/api/')) {
    event.respondWith(handleApiRequest(request));
    return;
  }

  // Handle different types of routes
  if (isApiRoute(url.pathname)) {
    event.respondWith(handleApiRequest(request));
    return;
  }
  
  if (isSpaRoute(url.pathname)) {
    // This is an SPA route - serve index.html with network-first
    event.respondWith(handleIndexHtmlRequest(request));
    return;
  }
  
  // Handle static assets
  event.respondWith(handleStaticRequest(request));
});

// Handle API requests with network-first strategy
async function handleApiRequest(request) {
  try {
      // Try network first
      const networkResponse = await fetch(request);
      
      // Clone the response for caching
      const responseClone = networkResponse.clone();
      
      // Cache successful responses
      if (networkResponse.ok) {
        const cache = await caches.open(DYNAMIC_CACHE);
        cache.put(request, responseClone);
      }
    
    return networkResponse;
  } catch (error) {
    console.log('Service Worker: Network failed for API request, trying cache', error);
    
    // Fallback to cache
    const cachedResponse = await caches.match(request);
    if (cachedResponse) {
      return cachedResponse;
    }
    
    // Return offline response for API calls
    return new Response(
      JSON.stringify({ 
        error: 'No internet connection',
        message: 'Please check your connection and try again'
      }),
      {
        status: 503,
        statusText: 'Service Unavailable',
        headers: {
          'Content-Type': 'application/json'
        }
      }
    );
  }
}

// Handle static requests with cache-first strategy
async function handleStaticRequest(request) {
  try {
    // Try cache first
    const cachedResponse = await caches.match(request);
    if (cachedResponse) {
      // Ensure SVG files are served with correct content type
      if (request.url.endsWith('.svg')) {
        const svgContent = await cachedResponse.text();
        return new Response(svgContent, {
          status: 200,
          headers: {
            'Content-Type': SVG_CONTENT_TYPE,
            'Cache-Control': 'public, max-age=31536000'
          }
        });
      }
      return cachedResponse;
    }
    
    // Fallback to network
    const networkResponse = await fetch(request);
    
    // Cache the response for future use
    if (networkResponse.ok) {
      const cache = await caches.open(DYNAMIC_CACHE);
      cache.put(request, networkResponse.clone());
    }
    
    return networkResponse;
  } catch (error) {
    console.log('Service Worker: Both cache and network failed', error);
    
    // Return offline page for navigation requests
    if (request.destination === 'document') {
      return caches.match('/index.html');
    }
    
    // Return empty response for other failed requests
    return new Response('', { status: 404 });
  }
}

// Handle index.html with network-first strategy
async function handleIndexHtmlRequest(request) {
  try {
    // Try network first
    const networkResponse = await fetch(request);
    
    if (networkResponse.ok) {
      // Cache the fresh response
      const cache = await caches.open(STATIC_CACHE);
      cache.put(request, networkResponse.clone());
      console.log('Service Worker: Updated index.html in cache');
    }
    
    return networkResponse;
  } catch (error) {
    console.log('Service Worker: Network failed for index.html, using cache', error);
    
    // Fallback to cache
    const cachedResponse = await caches.match(request);
    if (cachedResponse) {
      return cachedResponse;
    }
    
    // If no cache available, return offline response
    return new Response(
      '<html><body><h1>Offline</h1><p>Please check your connection and try again.</p></body></html>',
      {
        status: 200,
        headers: { 'Content-Type': 'text/html' }
      }
    );
  }
}

// Background sync for offline actions
self.addEventListener('sync', (event) => {
  if (event.tag === 'background-sync') {
    console.log('Service Worker: Background sync triggered');
    event.waitUntil(doBackgroundSync());
  }
});

async function doBackgroundSync() {
  try {
    // Get stored offline actions
    const offlineActions = await getOfflineActions();
    
    for (const action of offlineActions) {
      try {
        await processOfflineAction(action);
        await removeOfflineAction(action.id);
      } catch (error) {
        console.error('Service Worker: Failed to process offline action', error);
      }
    }
  } catch (error) {
    console.error('Service Worker: Background sync failed', error);
  }
}

// Helper functions for offline actions
async function getOfflineActions() {
  // This would typically use IndexedDB
  return [];
}

async function processOfflineAction(action) {
  // Process stored offline actions
  console.log('Service Worker: Processing offline action', action);
}

async function removeOfflineAction(actionId) {
  // Remove processed action from storage
  console.log('Service Worker: Removing processed action', actionId);
}

// Push notification handling
self.addEventListener('push', (event) => {
  console.log('Service Worker: Push notification received', event);
  
  const options = {
    body: event.data ? event.data.text() : 'New message from OMS Assistant',
    icon: '/icons/icon-192x192.svg',
    badge: '/icons/icon-192x192.svg',
    vibrate: [100, 50, 100],
    data: {
      dateOfArrival: Date.now(),
      primaryKey: 1
    },
    actions: [
      {
        action: 'explore',
        title: 'Open App',
        icon: '/icons/icon-192x192.svg'
      },
      {
        action: 'close',
        title: 'Close',
        icon: '/icons/icon-192x192.svg'
      }
    ]
  };
  
  event.waitUntil(
    self.registration.showNotification('OMS Assistant', options)
  );
});

// Notification click handling
self.addEventListener('notificationclick', (event) => {
  console.log('Service Worker: Notification clicked', event);
  
  event.notification.close();
  
  if (event.action === 'explore') {
    event.waitUntil(
      clients.openWindow('/')
    );
  }
});
