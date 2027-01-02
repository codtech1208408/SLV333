type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
};

let deferredPrompt: BeforeInstallPromptEvent | null = null;
let initialized = false;

export function isAppInstalled(): boolean {
  if (typeof window === 'undefined') return false;
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    (window.navigator as { standalone?: boolean }).standalone === true
  );
}

export function initPwaInstall(): void {
  if (initialized || typeof window === 'undefined') return;
  initialized = true;

  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('/sw.js').catch(() => {});
  }

  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPrompt = e as BeforeInstallPromptEvent;
    window.dispatchEvent(new Event('slv-install-ready'));
  });

  window.addEventListener('appinstalled', () => {
    deferredPrompt = null;
    window.dispatchEvent(new Event('slv-install-done'));
  });
}

export async function triggerPwaInstall(): Promise<{
  status: 'accepted' | 'dismissed' | 'manual';
  message: string;
}> {
  if (deferredPrompt) {
    await deferredPrompt.prompt();
    const choice = await deferredPrompt.userChoice;
    deferredPrompt = null;
    if (choice.outcome === 'accepted') {
      return { status: 'accepted', message: 'Installing SLV333 App...' };
    }
    return { status: 'dismissed', message: 'Install cancelled. You can install anytime from browser menu.' };
  }

  const ua = typeof navigator !== 'undefined' ? navigator.userAgent : '';
  const isIos = /iPhone|iPad|iPod/i.test(ua);
  const isMobile = /Android|Mobile/i.test(ua);

  if (isIos) {
    return {
      status: 'manual',
      message: 'Tap Share (↑) at the bottom of Safari and choose "Add to Home Screen".',
    };
  }
  if (isMobile) {
    return {
      status: 'manual',
      message: 'Tap browser menu (⋮) → "Install app" or "Add to Home screen".',
    };
  }
  return {
    status: 'manual',
    message: 'Click browser menu (⋮) → "Cast, save, and share" → "Install page as app..."',
  };
}
