const CACHE_NAME = 'sman1-v1';
const URLS = [
  '/',
  '/index.html',
  '/register.html',
  '/attendance.html',
  '/guru.html',
  '/styles.css',
  '/app.js',
  '/db.js',
  '/sync.js',
  'https://cdn.jsdelivr.net/npm/face-api.js@0.22.2/dist/face-api.min.js',
  'https://fonts.googleapis.com/icon?family=Material+Icons',
  // WAJIB CACHE MODEL AGAR BISA OFFLINE
  '/models/ssd_mobilenetv1_model-weights_manifest.json',
  '/models/ssd_mobilenetv1_model-shard1',
  '/models/face_landmark_68_model-weights_manifest.json',
  '/models/face_landmark_68_model-shard1',
  '/models/face_recognition_model-weights_manifest.json',
  '/models/face_recognition_model-shard1'
];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE_NAME).then(c => c.addAll(URLS)));
});

self.addEventListener('fetch', event => {
  event.respondWith(
    caches.match(event.request).then(res => {
      // Return cache or fetch network (Stale-while-revalidate pattern simple)
      return res || fetch(event.request);
    })
  );
});