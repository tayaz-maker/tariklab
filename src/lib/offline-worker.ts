/**
 * The root worker keeps the site for offline use (public/sw.js). It starts once the page has loaded: what it stores
 * ahead must not compete with the pictures and scripts the page is waiting for.
 */
export function registerOfflineWorker(): Promise<ServiceWorkerRegistration> | null {
  if (!import.meta.env.PROD || typeof window === "undefined" || !("serviceWorker" in navigator)) return null;
  const register = () => navigator.serviceWorker.register("/sw.js");
  if (document.readyState === "complete") return register();
  return new Promise((resolve, reject) => {
    window.addEventListener("load", () => register().then(resolve, reject), { once: true });
  });
}
