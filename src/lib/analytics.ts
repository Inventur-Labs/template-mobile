/**
 * Google Analytics 4, through Firebase. Off until the Firebase files are in the
 * project and EXPO_PUBLIC_ANALYTICS_ENABLED is "true" (ADR-002, README).
 *
 * Screens are tracked for you. Use the same event names in every project so
 * reports line up, and mark the first three as key events in GA4:
 *
 *   sign_up         an account was created
 *   purchase        an order or subscription was paid
 *   generate_lead   a contact, quote or booking form was sent
 *   login           someone signed in
 *
 * Never send names, emails, phone numbers, health details or anything a
 * person typed: Google's terms forbid personal information.
 */
import type * as FirebaseAnalytics from '@react-native-firebase/analytics';
import { Platform } from 'react-native';

type EventParams = Record<string, string | number | boolean>;
type Firebase = typeof FirebaseAnalytics;

const enabled = process.env.EXPO_PUBLIC_ANALYTICS_ENABLED === 'true' && Platform.OS !== 'web';

/** Loaded only when switched on. Analytics must never break the app, so a failure is only a warning. */
function withFirebase(run: (firebase: Firebase) => unknown): void {
  if (!enabled) return;
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    Promise.resolve(run(require('@react-native-firebase/analytics'))).catch(warn);
  } catch (error) {
    warn(error);
  }
}

function warn(error: unknown): void {
  console.warn('Analytics is on, but this build has no working Firebase setup.', error);
}

export function initAnalytics(): void {
  withFirebase((fb) => fb.setAnalyticsCollectionEnabled(fb.getAnalytics(), true));
}

export function track(event: string, params: EventParams = {}): void {
  withFirebase((fb) => fb.logEvent(fb.getAnalytics(), event, params));
}

/** Pass the route's pattern ("orders/[id]"), never the address with its real id. */
export function trackScreen(route: string): void {
  track('screen_view', { screen_name: route, screen_class: route });
}
