// JARVIS Service Worker for background operation
const CACHE_NAME = 'jarvis-v1';
const urlsToCache = [
  '/',
  '/static/js/bundle.js',
  '/static/css/main.css',
  '/manifest.json'
];

// Install service worker
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(urlsToCache))
  );
});

// Activate service worker
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          if (cacheName !== CACHE_NAME) {
            return caches.delete(cacheName);
          }
        })
      );
    })
  );
});

// Fetch handler for offline capability
self.addEventListener('fetch', (event) => {
  event.respondWith(
    caches.match(event.request)
      .then((response) => {
        if (response) {
          return response;
        }
        return fetch(event.request);
      })
  );
});

// Background sync for voice commands
self.addEventListener('sync', (event) => {
  if (event.tag === 'jarvis-voice-command') {
    event.waitUntil(processBackgroundCommand());
  }
});

// Handle background messages
self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'KEEP_JARVIS_ACTIVE') {
    // Keep service worker active
    event.ports[0].postMessage({
      status: 'JARVIS_ACTIVE',
      timestamp: Date.now()
    });
  }
});

// Process voice commands in background
async function processBackgroundCommand() {
  try {
    // Get pending commands from IndexedDB
    const commands = await getPendingCommands();
    
    for (const command of commands) {
      // Send to backend for processing
      const response = await fetch('/api/jarvis/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: command.text,
          language: command.language || 'en',
          history: []
        }),
      });
      
      if (response.ok) {
        const result = await response.json();
        
        // Show notification for response
        self.registration.showNotification('JARVIS Response', {
          body: result.text,
          icon: '/jarvis-icon.png',
          badge: '/jarvis-badge.png',
          tag: 'jarvis-response',
          requireInteraction: true,
          actions: [
            {
              action: 'open',
              title: 'Open JARVIS'
            }
          ]
        });
        
        // Mark command as processed
        await markCommandProcessed(command.id);
      }
    }
  } catch (error) {
    console.error('Background command processing failed:', error);
  }
}

// IndexedDB helper functions
async function getPendingCommands() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('jarvis-db', 1);
    
    request.onsuccess = () => {
      const db = request.result;
      const transaction = db.transaction(['commands'], 'readonly');
      const store = transaction.objectStore('commands');
      const getAllRequest = store.getAll();
      
      getAllRequest.onsuccess = () => {
        resolve(getAllRequest.result.filter(cmd => !cmd.processed));
      };
    };
    
    request.onerror = () => reject(request.error);
  });
}

async function markCommandProcessed(commandId) {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('jarvis-db', 1);
    
    request.onsuccess = () => {
      const db = request.result;
      const transaction = db.transaction(['commands'], 'readwrite');
      const store = transaction.objectStore('commands');
      
      const getRequest = store.get(commandId);
      getRequest.onsuccess = () => {
        const command = getRequest.result;
        if (command) {
          command.processed = true;
          store.put(command);
        }
        resolve();
      };
    };
    
    request.onerror = () => reject(request.error);
  });
}

// Handle notification clicks
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  
  if (event.action === 'open') {
    event.waitUntil(
      clients.matchAll().then((clients) => {
        if (clients.length > 0) {
          return clients[0].focus();
        }
        return self.clients.openWindow('/');
      })
    );
  }
});