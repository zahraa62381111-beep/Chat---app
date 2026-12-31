// ===== Firebase Messaging (لازم يكون أول شيء) =====
importScripts('https://www.gstatic.com/firebasejs/10.14.1/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/10.14.1/firebase-messaging-compat.js');

firebase.initializeApp({
  apiKey: "AIzaSyC4xf2Zux1y7igHWoVMGr1D1sqBk1dODR0",
  authDomain: "chat-b7d29.firebaseapp.com",
  projectId: "chat-b7d29",
  storageBucket: "chat-b7d29.firebasestorage.app",
  messagingSenderId: "180533047807",
  appId: "1:180533047807:web:c188d6b51b04b9fa5077ca"
});

const messaging = firebase.messaging();

// استقبال الإشعارات والتطبيق مغلق أو في الخلفية
messaging.onBackgroundMessage((payload) => {
  console.log('📩 Background message:', payload);
  const { title, body } = payload.notification || {};
  const data = payload.data || {};
  self.registration.showNotification(title || 'Chat', {
    body: body || '',
    icon: 'icon-192.png',
    badge: 'icon-192.png',
    vibrate: [200, 100, 200],
    tag: data.tag || ('msg-' + Date.now()),
    renotify: true,
    data: { url: data.url || '/' }
  });
});

// ===== الكاش (كودك القديم) =====
const CACHE_NAME = 'chat-app-v2';
const ASSETS = ['/', '/index.html', '/manifest.json'];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (url.origin !== location.origin) return;

  event.respondWith(
    caches.match(event.request).then((cached) => {
      return cached || fetch(event.request).then((response) => {
        if (response && response.status === 200) {
          const clone = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
        }
        return response;
      }).catch(() => caches.match('/index.html'));
    })
  );
});

// ===== عند الضغط على الإشعار =====
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const url = event.notification.data?.url || '/';
  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then((list) => {
      for (const c of list) {
        if (c.url.includes(self.location.origin) && 'focus' in c) return c.focus();
      }
      return clients.openWindow(url);
    })
  );
});