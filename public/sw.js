// Service Worker Gabungan: PWA (Mode APK) + Push Notification FCM (Mandiri tanpa importScripts)
// Strategi Network-First agar data Firebase selalu real-time & instalasi SW 100% stabil di Android/iOS.

const CACHE_NAME = 'siap-ok-ibs-v4';

// Tangani pesan Push FCM saat aplikasi ditutup / layar HP terkunci
self.addEventListener('push', (event) => {
  let payload = {};
  try {
    payload = event.data ? event.data.json() : {};
  } catch {
    payload = { data: { body: event.data ? event.data.text() : '' } };
  }

  const data = payload.data || payload.notification || {};
  const isCito = data.priority === 'Cito';
  const title =
    data.title ||
    (isCito ? '🚨 CITO BARU — SIAP-OK IBS' : '🔔 Pendaftaran Operasi Baru — SIAP-OK');
  const body =
    data.body ||
    `Ruang: ${data.originUnit || '-'} | Pasien: ${data.patientName || 'Pasien baru'} | Dx: ${data.diagnosis || '-'} | Dr. Bedah: ${data.surgeon || '-'}`;

  event.waitUntil(
    self.registration.showNotification(title, {
      body,
      icon: '/icon.png',
      badge: '/icon.png',
      tag: data.opId || `siap-ok-${Date.now()}`,
      renotify: true,
      requireInteraction: isCito,
      vibrate: isCito ? [350, 120, 350, 120, 500] : [200, 100, 200],
      data: { url: '/' },
    })
  );
});

// Buka atau fokuskan aplikasi SIAP-OK saat notifikasi diketuk
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const targetUrl = event.notification?.data?.url || '/';
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
      for (const client of clientList) {
        if ('focus' in client) {
          return client.focus();
        }
      }
      if (self.clients.openWindow) {
        return self.clients.openWindow(targetUrl);
      }
      return undefined;
    })
  );
});

self.addEventListener('install', () => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;

  event.respondWith(
    fetch(event.request).catch(() => caches.match(event.request))
  );
});
