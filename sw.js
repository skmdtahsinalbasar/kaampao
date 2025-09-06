const CACHE_NAME = 'kaampao-v1';
const APP_SHELL_URLS = [
    '/',
    '/index.html',
    '/manifest.json',
    '/index.tsx',
    '/App.tsx',
    '/types.ts',
    '/constants.tsx',
    '/services/api.ts',
    '/services/geminiService.ts',
    '/services/applicationService.ts',
    '/components/common/Header.tsx',
    '/components/common/Spinner.tsx',
    '/components/common/Modal.tsx',
    '/components/common/StarRating.tsx',
    '/components/common/StarRatingInput.tsx',
    '/components/common/LanguageSelectionScreen.tsx',
    '/components/auth/Login.tsx',
    '/components/auth/Signup.tsx',
    '/components/worker/JobCard.tsx',
    '/components/worker/WorkerDashboard.tsx',
    '/components/worker/MyApplicationsScreen.tsx',
    '/components/worker/JobFilters.tsx',
    '/components/worker/AiResumeBuilderModal.tsx',
    '/components/employer/WorkerCard.tsx',
    '/components/employer/PostJobForm.tsx',
    '/components/employer/EmployerDashboard.tsx',
    '/components/common/InstallPWAButton.tsx',
    '/components/common/VoiceAssistant.tsx'
];

// Install: Caches the app shell
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => {
        console.log('Service Worker: Caching App Shell');
        return cache.addAll(APP_SHELL_URLS);
      })
      .then(() => self.skipWaiting())
  );
});

// Activate: Cleans up old caches
self.addEventListener('activate', (event) => {
  const currentCaches = [CACHE_NAME];
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return cacheNames.filter((cacheName) => !currentCaches.includes(cacheName));
    }).then((cachesToDelete) => {
      return Promise.all(cachesToDelete.map((cacheToDelete) => {
        return caches.delete(cacheToDelete);
      }));
    }).then(() => self.clients.claim())
  );
});

// Fetch: Serves from cache first, then network. Excludes API calls.
self.addEventListener('fetch', (event) => {
  // We only want to handle GET requests
  if (event.request.method !== 'GET') {
    return;
  }

  // For API calls to Google, always go to the network
  if (event.request.url.includes('generativelanguage.googleapis.com')) {
      event.respondWith(fetch(event.request));
      return;
  }
  
  // For other requests, use cache-first strategy
  event.respondWith(
    caches.match(event.request)
      .then((response) => {
        return response || fetch(event.request).then((fetchResponse) => {
            // Optional: Cache new resources dynamically if they are from our origin or CDN
            // For simplicity, we are only pre-caching the app shell.
            return fetchResponse;
        });
      })
  );
});