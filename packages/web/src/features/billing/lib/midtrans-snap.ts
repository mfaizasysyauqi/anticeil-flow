export interface SnapCallbacks {
  onSuccess?: (result?: unknown) => void;
  onPending?: (result?: unknown) => void;
  onError?: (result?: unknown) => void;
  onClose?: () => void;
}

interface SnapClient {
  pay: (token: string, callbacks?: SnapCallbacks) => void;
}

const getSnap = (): SnapClient | null =>
  (window as Window & { snap?: SnapClient }).snap ?? null;

const SNAP_LOAD_TIMEOUT_MS = 8000;
let snapLoadPromise: Promise<void> | null = null;

export const loadMidtransSnap = (
  clientKey?: string,
  isProduction?: boolean,
): Promise<void> => {
  if (getSnap()) return Promise.resolve();
  if (snapLoadPromise) return snapLoadPromise;

  const resolvedKey =
    clientKey ||
    (import.meta.env.VITE_MIDTRANS_CLIENT_KEY as string | undefined) ||
    '';
  const isProd =
    isProduction ?? import.meta.env.VITE_MIDTRANS_IS_PRODUCTION === 'true';
  const src = isProd
    ? 'https://app.midtrans.com/snap/snap.js'
    : 'https://app.sandbox.midtrans.com/snap/snap.js';

  snapLoadPromise = new Promise<void>((resolve) => {
    let settled = false;
    const finish = () => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timer);
      resolve();
    };
    const timer = window.setTimeout(finish, SNAP_LOAD_TIMEOUT_MS);

    document.querySelector(`script[src="${src}"]`)?.remove();

    const script = document.createElement('script');
    script.src = src;
    if (resolvedKey) {
      script.setAttribute('data-client-key', resolvedKey);
    }
    script.onload = finish;
    script.onerror = finish;
    document.head.appendChild(script);
  }).then(() => {
    snapLoadPromise = null;
  });

  return snapLoadPromise;
};

export const openMidtransRedirectModal = (
  redirectUrl: string,
  onClose?: () => void,
  onFinish?: () => void,
): void => {
  if (typeof document === 'undefined') return;
  document.getElementById('anticeil-flow-midtrans-modal')?.remove();

  const overlay = document.createElement('div');
  overlay.id = 'anticeil-flow-midtrans-modal';
  overlay.style.cssText =
    'position:fixed;inset:0;z-index:99999;display:flex;align-items:center;justify-content:center;background:rgba(0,0,0,0.72);backdrop-filter:blur(4px);padding:16px;';

  const card = document.createElement('div');
  card.style.cssText =
    'width:min(460px,100%);height:min(680px,calc(100vh - 32px));display:flex;flex-direction:column;border-radius:16px;overflow:hidden;background:#000;border:1px solid rgba(255,255,255,0.14);box-shadow:0 24px 64px rgba(0,0,0,0.65);';

  const header = document.createElement('div');
  header.style.cssText =
    'display:flex;align-items:center;justify-content:space-between;padding:10px 14px;background:#000;color:#f3f4f6;font-family:inherit;font-size:13px;font-weight:600;';

  const title = document.createElement('span');
  title.textContent = 'Checkout';

  const closeBtn = document.createElement('button');
  closeBtn.type = 'button';
  closeBtn.textContent = '✕';
  closeBtn.setAttribute('aria-label', 'Close checkout');
  closeBtn.style.cssText =
    'background:transparent;border:0;color:#9ca3af;font-size:16px;line-height:1;padding:4px 8px;border-radius:6px;cursor:pointer;';

  const iframe = document.createElement('iframe');
  iframe.src = redirectUrl;
  iframe.title = 'Midtrans Snap Checkout';
  iframe.allow = 'payment *';
  iframe.style.cssText = 'width:100%;flex:1;border:0;background:#fff;';

  let closed = false;
  const close = (completed = false) => {
    if (closed) return;
    closed = true;
    window.removeEventListener('keydown', onKeyDown);
    overlay.remove();
    if (completed) {
      onFinish?.();
    } else {
      onClose?.();
    }
  };
  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'Escape') close(false);
  };

  iframe.onload = () => {
    try {
      const href = iframe.contentWindow?.location?.href;
      if (href && href.startsWith(window.location.origin)) {
        close(true);
      }
    } catch {
      // Cross-origin while on Midtrans Snap
    }
  };

  closeBtn.onclick = () => close(false);
  overlay.onclick = (e) => {
    if (e.target === overlay) close(false);
  };
  window.addEventListener('keydown', onKeyDown);

  header.appendChild(title);
  header.appendChild(closeBtn);
  card.appendChild(header);
  card.appendChild(iframe);
  overlay.appendChild(card);
  document.body.appendChild(overlay);
};

export const openMidtransSnap = async (opts: {
  snapToken?: string;
  redirectUrl?: string | null;
  clientKey?: string;
  isProduction?: boolean;
  callbacks?: SnapCallbacks;
  onIframeClose?: () => void;
}): Promise<'snap' | 'iframe' | 'none'> => {
  if (opts.redirectUrl) {
    openMidtransRedirectModal(
      opts.redirectUrl,
      opts.onIframeClose ?? opts.callbacks?.onClose,
      () => opts.callbacks?.onSuccess?.(),
    );
    return 'iframe';
  }

  await loadMidtransSnap(opts.clientKey, opts.isProduction);
  const snap = getSnap();

  if (snap && opts.snapToken && opts.clientKey) {
    try {
      snap.pay(opts.snapToken, opts.callbacks);
      return 'snap';
    } catch {
      return 'none';
    }
  }

  return 'none';
};
