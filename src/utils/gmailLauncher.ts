export type DevicePlatform = 'android' | 'ios' | 'web';

export interface GmailComposePayload {
  to: string;
  subject: string;
  body: string;
}

export interface GmailComposeLinks {
  platform: DevicePlatform;
  androidIntentUrl: string;
  iosGmailUrl: string;
  gmailWebUrl: string;
  mailtoUrl: string;
  primaryUrl: string;
}

const STRICT_EMAIL_RE = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

export function detectPlatform(): DevicePlatform {
  if (typeof navigator === 'undefined') return 'web';
  const ua = navigator.userAgent.toLowerCase();
  if (/android/.test(ua)) return 'android';
  if (/iphone|ipad|ipod/.test(ua)) return 'ios';
  return 'web';
}

export function isVerifiedRecipientFormat(email: string): boolean {
  const clean = email.trim();
  if (!clean || /[\r\n]/.test(clean)) return false;
  return STRICT_EMAIL_RE.test(clean);
}

export function buildGmailComposeLinks(payload: GmailComposePayload): GmailComposeLinks {
  const cleanTo = payload.to.trim();
  if (!isVerifiedRecipientFormat(cleanTo)) {
    throw new Error('Recipient email failed format validation.');
  }

  // Strip control chars from subject to avoid header injection
  const cleanSubject = payload.subject.replace(/[\r\n]+/g, ' ').trim();
  const cleanBody = payload.body.trim();

  const encTo = encodeURIComponent(cleanTo);
  const encSubject = encodeURIComponent(cleanSubject);
  const encBody = encodeURIComponent(cleanBody);

  // Android Gmail direct package intent (opens installed Gmail app directly without OAuth/login)
  const androidIntentUrl = `intent:mailto:${encTo}?subject=${encSubject}&body=${encBody}#Intent;package=com.google.android.gm;end`;

  // iOS Gmail app compose URL scheme
  const iosGmailUrl = `googlegmail:///co?to=${encTo}&subject=${encSubject}&body=${encBody}`;

  // Standard mailto fallback (works across Android, iOS Mail/Gmail, and desktop mail clients)
  const mailtoUrl = `mailto:${cleanTo}?subject=${encSubject}&body=${encBody}`;

  // Official Gmail web compose URL (opens user's existing browser Gmail session, zero OAuth/password)
  const gmailWebUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${encTo}&su=${encSubject}&body=${encBody}`;

  const platform = detectPlatform();
  const primaryUrl =
    platform === 'android'
      ? androidIntentUrl
      : platform === 'ios'
        ? iosGmailUrl
        : gmailWebUrl;

  return {
    platform,
    androidIntentUrl,
    iosGmailUrl,
    gmailWebUrl,
    mailtoUrl,
    primaryUrl,
  };
}

export interface LaunchAttemptResult {
  platform: DevicePlatform;
  links: GmailComposeLinks;
  handoffDetected: boolean;
  usedFallback: boolean;
}

function triggerAnchorNavigation(url: string, newTab: boolean): void {
  const a = document.createElement('a');
  a.href = url;
  if (newTab) {
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
  }
  a.style.display = 'none';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
}

/**
 * Launches the installed Gmail app (Android intent / iOS URL scheme) or Gmail web compose (Web/PWA)
 * without requiring login, OAuth, or passwords. Detects app-switch via visibility/blur events and
 * invokes mailto fallback on mobile when Gmail app does not appear to respond.
 */
export function launchGmailCompose(payload: GmailComposePayload): Promise<LaunchAttemptResult> {
  const links = buildGmailComposeLinks(payload);
  const {platform} = links;

  return new Promise((resolve) => {
    if (platform === 'web') {
      // On Web/PWA desktop, open Gmail web compose in a new tab via safe anchor click
      triggerAnchorNavigation(links.gmailWebUrl, true);
      resolve({
        platform,
        links,
        handoffDetected: true,
        usedFallback: false,
      });
      return;
    }

    // Mobile (Android / iOS): monitor visibility/blur to detect whether native Gmail app opened
    let switchedToApp = false;
    const markSwitched = () => {
      if (document.hidden || document.visibilityState === 'hidden') {
        switchedToApp = true;
      }
    };
    const onBlur = () => {
      switchedToApp = true;
    };

    document.addEventListener('visibilitychange', markSwitched);
    window.addEventListener('blur', onBlur);

    // Attempt native Gmail compose
    triggerAnchorNavigation(links.primaryUrl, false);

    window.setTimeout(() => {
      document.removeEventListener('visibilitychange', markSwitched);
      window.removeEventListener('blur', onBlur);

      if (!switchedToApp) {
        // Gmail app not detected or blocked — automatically offer mailto fallback
        triggerAnchorNavigation(links.mailtoUrl, false);
        resolve({
          platform,
          links,
          handoffDetected: false,
          usedFallback: true,
        });
      } else {
        resolve({
          platform,
          links,
          handoffDetected: true,
          usedFallback: false,
        });
      }
    }, 1300);
  });
}
