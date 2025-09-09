import { useState, useEffect, useCallback } from 'react';

interface UseBackgroundOperationProps {
  onBackgroundCommand?: (command: string) => void;
}

export const useBackgroundOperation = ({ onBackgroundCommand }: UseBackgroundOperationProps = {}) => {
  const [isBackgroundEnabled, setIsBackgroundEnabled] = useState(false);
  const [wakeLock, setWakeLock] = useState<WakeLockSentinel | null>(null);
  const [isServiceWorkerRegistered, setIsServiceWorkerRegistered] = useState(false);

  // Register service worker for background operation
  useEffect(() => {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js')
        .then((registration) => {
          console.log('JARVIS Service Worker registered:', registration);
          setIsServiceWorkerRegistered(true);
          
          // Enable background sync
          if ('sync' in registration) {
            registration.sync.register('jarvis-voice-command');
          }
        })
        .catch((error) => {
          console.error('Service Worker registration failed:', error);
        });
    }
  }, []);

  // Request notification permission
  useEffect(() => {
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission().then((permission) => {
        console.log('Notification permission:', permission);
      });
    }
  }, []);

  // Initialize IndexedDB for background command storage
  useEffect(() => {
    const initDB = () => {
      const request = indexedDB.open('jarvis-db', 1);
      
      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains('commands')) {
          const store = db.createObjectStore('commands', { keyPath: 'id' });
          store.createIndex('processed', 'processed', { unique: false });
        }
      };
      
      request.onsuccess = () => {
        console.log('JARVIS IndexedDB initialized');
      };
    };
    
    if ('indexedDB' in window) {
      initDB();
    }
  }, []);

  // Wake Lock API to prevent screen sleep
  const requestWakeLock = useCallback(async () => {
    try {
      if ('wakeLock' in navigator) {
        const wakeLockSentinel = await navigator.wakeLock.request('screen');
        setWakeLock(wakeLockSentinel);
        
        wakeLockSentinel.addEventListener('release', () => {
          console.log('Wake Lock was released');
          setWakeLock(null);
        });
        
        console.log('Wake Lock is active');
        return true;
      }
    } catch (err) {
      console.error('Failed to request wake lock:', err);
    }
    return false;
  }, []);

  // Release wake lock
  const releaseWakeLock = useCallback(async () => {
    if (wakeLock) {
      await wakeLock.release();
      setWakeLock(null);
    }
  }, [wakeLock]);

  // Store command for background processing
  const storeBackgroundCommand = useCallback(async (command: string, language: string = 'en') => {
    if (!isServiceWorkerRegistered) return false;
    
    try {
      const request = indexedDB.open('jarvis-db', 1);
      
      request.onsuccess = () => {
        const db = request.result;
        const transaction = db.transaction(['commands'], 'readwrite');
        const store = transaction.objectStore('commands');
        
        const commandData = {
          id: Date.now().toString(),
          text: command,
          language,
          timestamp: new Date(),
          processed: false
        };
        
        store.add(commandData);
        
        // Trigger background sync
        if ('serviceWorker' in navigator && navigator.serviceWorker.controller) {
          navigator.serviceWorker.ready.then((registration) => {
            return registration.sync.register('jarvis-voice-command');
          });
        }
      };
      
      return true;
    } catch (error) {
      console.error('Failed to store background command:', error);
      return false;
    }
  }, [isServiceWorkerRegistered]);

  // Enable background operation
  const enableBackgroundOperation = useCallback(async () => {
    const wakeLockGranted = await requestWakeLock();
    
    if (wakeLockGranted && isServiceWorkerRegistered) {
      setIsBackgroundEnabled(true);
      
      // Keep service worker active
      if (navigator.serviceWorker.controller) {
        const messageChannel = new MessageChannel();
        navigator.serviceWorker.controller.postMessage(
          { type: 'KEEP_JARVIS_ACTIVE' },
          [messageChannel.port2]
        );
      }
      
      return true;
    }
    
    return false;
  }, [requestWakeLock, isServiceWorkerRegistered]);

  // Disable background operation
  const disableBackgroundOperation = useCallback(async () => {
    await releaseWakeLock();
    setIsBackgroundEnabled(false);
  }, [releaseWakeLock]);

  // Handle visibility change (when screen goes off/on)
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.hidden && isBackgroundEnabled) {
        // App is now in background, ensure service worker stays active
        if (navigator.serviceWorker.controller) {
          navigator.serviceWorker.controller.postMessage({
            type: 'KEEP_JARVIS_ACTIVE'
          });
        }
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [isBackgroundEnabled]);

  return {
    isBackgroundEnabled,
    isServiceWorkerRegistered,
    wakeLock: !!wakeLock,
    enableBackgroundOperation,
    disableBackgroundOperation,
    storeBackgroundCommand,
    requestWakeLock,
    releaseWakeLock
  };
};