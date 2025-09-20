/**
 * Snake Game - Service Worker
 * Provides offline functionality and caching for the game
 */

const CACHE_NAME = 'snake-game-v1.0.0';
const STATIC_CACHE = 'snake-game-static-v1';
const DYNAMIC_CACHE = 'snake-game-dynamic-v1';

// Files to cache immediately
const STATIC_FILES = [
    '/',
    '/index.html',
    '/css/styles.css',
    '/css/game.css',
    '/css/responsive.css',
    '/css/enhanced.css',
    '/js/main.js',
    '/js/game.js',
    '/js/snake.js',
    '/js/food.js',
    '/js/audio.js',
    '/js/storage.js',
    '/js/ui.js',
    '/js/particles.js',
    '/js/performance.js',
    '/js/canvas-renderer.js',
    '/js/asset-loader.js',
    '/js/error-handler.js',
    '/js/object-pool.js',
    '/assets/',
    '/build/build-config.js',
    '/manifest.json',
    '/offline.html'
];

// Install event - cache static files
self.addEventListener('install', (event) => {
    console.log('[Service Worker] Installing...');

    event.waitUntil(
        caches.open(STATIC_CACHE)
            .then((cache) => {
                console.log('[Service Worker] Caching static files');
                return cache.addAll(STATIC_FILES);
            })
            .then(() => {
                console.log('[Service Worker] Static files cached successfully');
                return self.skipWaiting(); // Activate immediately
            })
            .catch((error) => {
                console.error('[Service Worker] Error caching static files:', error);
            })
    );
});

// Activate event - clean up old caches
self.addEventListener('activate', (event) => {
    console.log('[Service Worker] Activating...');

    event.waitUntil(
        caches.keys()
            .then((cacheNames) => {
                return Promise.all(
                    cacheNames.map((cacheName) => {
                        if (cacheName !== STATIC_CACHE && cacheName !== DYNAMIC_CACHE) {
                            console.log('[Service Worker] Deleting old cache:', cacheName);
                            return caches.delete(cacheName);
                        }
                    })
                );
            })
            .then(() => {
                console.log('[Service Worker] Activated successfully');
                return self.clients.claim(); // Take control immediately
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

    // Skip cross-origin requests
    if (url.origin !== location.origin) {
        return;
    }

    event.respondWith(
        cacheFirst(request)
            .catch(() => networkFirst(request))
            .catch(() => offlineFallback(request))
    );
});

/**
 * Cache-first strategy for static assets
 */
async function cacheFirst(request) {
    const cache = await caches.open(STATIC_CACHE);
    const cached = await cache.match(request);

    if (cached) {
        console.log('[Service Worker] Serving from cache:', request.url);
        return cached;
    }

    throw new Error('Not in cache');
}

/**
 * Network-first strategy for dynamic content
 */
async function networkFirst(request) {
    try {
        console.log('[Service Worker] Fetching from network:', request.url);
        const response = await fetch(request);

        // Cache successful responses
        if (response.ok) {
            const cache = await caches.open(DYNAMIC_CACHE);
            cache.put(request, response.clone());
        }

        return response;
    } catch (error) {
        console.log('[Service Worker] Network failed, trying cache:', request.url);
        const cache = await caches.open(DYNAMIC_CACHE);
        const cached = await cache.match(request);

        if (cached) {
            return cached;
        }

        throw error;
    }
}

/**
 * Offline fallback
 */
async function offlineFallback(request) {
    const url = new URL(request.url);

    // Return offline page for navigation requests
    if (request.mode === 'navigate') {
        console.log('[Service Worker] Serving offline page');
        return caches.match('/offline.html');
    }

    // Return a generic offline response for other requests
    return new Response('Offline content not available', {
        status: 503,
        statusText: 'Service Unavailable',
        headers: new Headers({
            'Content-Type': 'text/plain'
        })
    });
}

// Background sync for game data
self.addEventListener('sync', (event) => {
    console.log('[Service Worker] Background sync triggered:', event.tag);

    if (event.tag === 'game-data-sync') {
        event.waitUntil(syncGameData());
    }
});

/**
 * Sync game data when online
 */
async function syncGameData() {
    try {
        console.log('[Service Worker] Syncing game data...');

        // Get all clients
        const clients = await self.clients.matchAll();

        // Notify clients to sync their data
        clients.forEach(client => {
            client.postMessage({
                type: 'SYNC_GAME_DATA',
                timestamp: Date.now()
            });
        });

        console.log('[Service Worker] Game data sync completed');
    } catch (error) {
        console.error('[Service Worker] Game data sync failed:', error);
    }
}

// Push notification handling
self.addEventListener('push', (event) => {
    console.log('[Service Worker] Push notification received');

    if (event.data) {
        const data = event.data.json();
        const options = {
            body: data.body || 'New update available!',
            icon: '/assets/icon-192x192.png',
            badge: '/assets/badge-72x72.png',
            vibrate: [200, 100, 200],
            data: {
                url: data.url || '/'
            },
            actions: [
                {
                    action: 'open',
                    title: 'Open Game',
                    icon: '/assets/icon-96x96.png'
                },
                {
                    action: 'close',
                    title: 'Close'
                }
            ]
        };

        event.waitUntil(
            self.registration.showNotification(data.title || 'Snake Game', options)
        );
    }
});

// Notification click handling
self.addEventListener('notificationclick', (event) => {
    console.log('[Service Worker] Notification clicked');

    event.notification.close();

    if (event.action === 'open') {
        event.waitUntil(
            clients.openWindow(event.notification.data.url || '/')
        );
    }
});

// Message handling from main thread
self.addEventListener('message', (event) => {
    console.log('[Service Worker] Message received:', event.data);

    const { type, data } = event.data;

    switch (type) {
        case 'SKIP_WAITING':
            self.skipWaiting();
            break;

        case 'GET_VERSION':
            event.ports[0].postMessage({
                type: 'VERSION',
                version: CACHE_NAME
            });
            break;

        case 'CLEAR_CACHE':
            clearCache(data.pattern);
            break;

        case 'UPDATE_CACHE':
            updateCache();
            break;
    }
});

/**
 * Clear cache with pattern matching
 */
async function clearCache(pattern) {
    try {
        const cacheNames = await caches.keys();

        await Promise.all(
            cacheNames.map(async (cacheName) => {
                if (cacheName.includes(pattern)) {
                    console.log('[Service Worker] Clearing cache:', cacheName);
                    await caches.delete(cacheName);
                }
            })
        );

        console.log('[Service Worker] Cache cleared successfully');
    } catch (error) {
        console.error('[Service Worker] Error clearing cache:', error);
    }
}

/**
 * Update cache with new files
 */
async function updateCache() {
    try {
        console.log('[Service Worker] Updating cache...');

        const cache = await caches.open(STATIC_CACHE);
        await cache.addAll(STATIC_FILES);

        console.log('[Service Worker] Cache updated successfully');
    } catch (error) {
        console.error('[Service Worker] Error updating cache:', error);
    }
}

// Error handling
self.addEventListener('error', (event) => {
    console.error('[Service Worker] Global error:', event.error);
});

self.addEventListener('unhandledrejection', (event) => {
    console.error('[Service Worker] Unhandled promise rejection:', event.reason);
});

// Export for potential use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        CACHE_NAME,
        STATIC_CACHE,
        DYNAMIC_CACHE,
        STATIC_FILES
    };
}