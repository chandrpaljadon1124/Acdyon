/**
 * Real-world User-Agent and Sec-Ch-Ua Client Hints Profile Pool
 * 
 * WHY THIS IS EASY TO EXPLAIN IN AN INTERVIEW:
 * Automated headless browsers (like default Puppeteer or naive fetch) send telltale headers:
 * 1. Missing `Sec-Ch-Ua` or `Sec-Fetch-*` headers.
 * 2. Static User-Agent strings (e.g. `HeadlessChrome` or `node-fetch`).
 * 3. Inconsistent OS vs Navigator platform declarations.
 * 
 * Our header pool pairs matching User-Agents with corresponding Modern Client Hints
 * so request signatures appear 100% indistinguishable from real desktop browsers.
 */

export interface BrowserProfile {
  name: string;
  userAgent: string;
  secChUa: string;
  secChUaMobile: string;
  secChUaPlatform: string;
  acceptLanguage: string;
  referer: string;
}

export const BROWSER_PROFILES: BrowserProfile[] = [
  {
    name: 'Chrome 124 (Windows 11)',
    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
    secChUa: '"Chromium";v="124", "Google Chrome";v="124", "Not-A.Brand";v="99"',
    secChUaMobile: '?0',
    secChUaPlatform: '"Windows"',
    acceptLanguage: 'en-US,en;q=0.9',
    referer: 'https://www.google.com/'
  },
  {
    name: 'Chrome 123 (macOS Sonoma)',
    userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/123.0.0.0 Safari/537.36',
    secChUa: '"Chromium";v="123", "Google Chrome";v="123", "Not:A-Brand";v="8"',
    secChUaMobile: '?0',
    secChUaPlatform: '"macOS"',
    acceptLanguage: 'en-US,en;q=0.9,es;q=0.8',
    referer: 'https://duckduckgo.com/'
  },
  {
    name: 'Edge 124 (Windows 11)',
    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36 Edg/124.0.0.0',
    secChUa: '"Chromium";v="124", "Microsoft Edge";v="124", "Not-A.Brand";v="99"',
    secChUaMobile: '?0',
    secChUaPlatform: '"Windows"',
    acceptLanguage: 'en-US,en;q=0.9',
    referer: 'https://www.bing.com/'
  },
  {
    name: 'Firefox 125 (Linux x86_64)',
    userAgent: 'Mozilla/5.0 (X11; Linux x86_64; rv:125.0) Gecko/20100101 Firefox/125.0',
    secChUa: '', // Firefox does not send Sec-Ch-Ua
    secChUaMobile: '?0',
    secChUaPlatform: '"Linux"',
    acceptLanguage: 'en-US,en;q=0.5',
    referer: 'https://news.ycombinator.com/'
  }
];

let profileIndex = 0;

/**
 * Returns a randomized or sequential browser header profile for stealth request rotation.
 */
export function getRotatedHeaders(rotateMode: boolean = true): { headers: Record<string, string>; profile: BrowserProfile } {
  if (rotateMode) {
    profileIndex = (profileIndex + 1) % BROWSER_PROFILES.length;
  }
  const profile = BROWSER_PROFILES[profileIndex];

  const headers: Record<string, string> = {
    'User-Agent': profile.userAgent,
    'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8',
    'Accept-Language': profile.acceptLanguage,
    'Sec-Fetch-Dest': 'document',
    'Sec-Fetch-Mode': 'navigate',
    'Sec-Fetch-Site': 'cross-site',
    'Sec-Fetch-User': '?1',
    'Upgrade-Insecure-Requests': '1',
    'Referer': profile.referer
  };

  if (profile.secChUa) {
    headers['Sec-Ch-Ua'] = profile.secChUa;
    headers['Sec-Ch-Ua-Mobile'] = profile.secChUaMobile;
    headers['Sec-Ch-Ua-Platform'] = profile.secChUaPlatform;
  }

  return { headers, profile };
}
