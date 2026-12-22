import { CookieConsent } from '@/components/consent/cookie-consent';
import { GA_ID, gaEnabled } from '@/lib/analytics-config';

/**
 * Cookie consent is always asked for on a first visit. GA4 only loads when a real measurement
 * ID is configured AND the visitor accepted analytics.
 */
export function Analytics() {
  return <CookieConsent gaId={gaEnabled ? GA_ID : null} />;
}
