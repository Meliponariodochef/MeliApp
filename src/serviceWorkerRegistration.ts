export function registerServiceWorker(onSuccess?: () => void, onUpdate?: () => void) {
  if (!('serviceWorker' in navigator)) return;

  // In development/preview (Vite dev server), do not register the PWA SW so it never intercepts dev modules or triggers preview iframe fetch errors.
  const isDevEnv = Boolean((import.meta as ImportMeta & { env?: { DEV?: boolean } }).env?.DEV);
  if (isDevEnv) {
    navigator.serviceWorker
      .getRegistrations()
      .then((registrations) => {
        registrations.forEach((registration) => {
          registration.unregister().catch(() => {});
        });
      })
      .catch(() => {});
    return;
  }

  window.addEventListener('load', () => {
    const swUrl = '/sw.js';
    let refreshing = false;

    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (refreshing) return;
      refreshing = true;
      window.location.reload();
    });

    navigator.serviceWorker
      .register(swUrl)
      .then((registration) => {
        registration.update().catch(() => {});

        registration.onupdatefound = () => {
          const installingWorker = registration.installing;
          if (installingWorker == null) return;

          installingWorker.onstatechange = () => {
            if (installingWorker.state === 'installed') {
              if (navigator.serviceWorker.controller) {
                if (onUpdate) onUpdate();
              } else {
                if (onSuccess) onSuccess();
              }
            }
          };
        };
      })
      .catch((error) => {
        console.warn('[PWA] Erro ao registrar Service Worker:', error);
      });
  });
}

export function unregisterServiceWorker() {
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker
      .getRegistrations()
      .then((registrations) => {
        registrations.forEach((registration) => {
          registration.unregister().catch(() => {});
        });
      })
      .catch((error) => {
        console.warn('[PWA] Não foi possível remover Service Worker:', error);
      });
  }
}
