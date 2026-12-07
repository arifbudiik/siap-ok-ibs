// Service Worker Gabungan: PWA (Mode APK) + Firebase Cloud Messaging (Push Background)
// Menggunakan strategi Network-First agar data Firebase selalu real-time.

importScripts('https://www.gstatic.com/firebasejs/11.6.1/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/11.6.1/firebase-messaging-compat.js');

const CACHE_NAME = 'siap-ok-ibs-v2';

// Konfigurasi proyek Firebase SIAP-OK IBS
firebase.initializeApp({
  apiKey: 'AIzaSyABkzCpM_YpVHMVnwManhwaKuCq2Tq_g98',
  authDomain: 'siap-ok-ibs.firebaseapp.com',
  projectId: 'siap-ok-ibs',
  storageBucket: 'siap-ok-ibs.firebasestorage.app',
  messagingSenderId: '1013936794064',
  appId: '1:1013936794064:web:6c9eddf266f6817168f1d5',
});

const messaging = firebase.messaging();

// Tangani pesan Push FCM saat aplikasi ditutup / layar HP terkunci
messaging.onBackgroundMessage((payload) => {
  const data = payload?.data || {};
  const isCito = data.priority === 'Cito';
  const title =
    data.title ||
    (isCito ? '🚨 CITO BARU — SIAP-OK IBS' : '🔔 Pendaftaran Operasi Baru — SIAP-OK');
  const body =
    data.body ||
    `${data.originUnit || 'Ruangan'}: ${data.patientName || 'Pasien baru'} — ${data.procedure || 'Tindakan operasi'}`;

  self.registration.showNotification(title, {
    body,
    icon: '/icon.svg',
    badge: '/icon.svg',
    tag: data.opId || `siap-ok-${Date.now()}`,
    renotify: true,
    requireInteraction: isCito,
    vibrate: isCito ? [350, 120, 350, 120, 500] : [200, 100, 200],
    data: { url: '/' },
  });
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
