/**
 * Crash and error reports through Sentry. Off until EXPO_PUBLIC_SENTRY_DSN is
 * set (ADR-002). The DSN is public: it can only send reports, never read them.
 *
 * Reports say what broke and where, never who it was or what they typed.
 * Collecting more means updating the privacy policy and store answers first.
 */
import * as Sentry from '@sentry/react-native';
import type { ComponentType } from 'react';

const dsn = process.env.EXPO_PUBLIC_SENTRY_DSN?.trim() ?? '';

export function cleanBreadcrumb(crumb: Sentry.Breadcrumb): Sentry.Breadcrumb | null {
  // Console output and tapped labels can repeat what someone typed.
  if (crumb.category === 'console' || crumb.category === 'ui.click' || crumb.category === 'touch') {
    return null;
  }
  // Addresses keep their path but lose their query, which can hold ids or emails.
  const url: unknown = crumb.data?.url;
  if (typeof url === 'string') {
    return { ...crumb, data: { ...crumb.data, url: url.split(/[?#]/)[0] } };
  }
  return crumb;
}

export function initMonitoring(): void {
  if (!dsn) return;
  Sentry.init({
    dsn,
    sendDefaultPii: false,
    attachScreenshot: false,
    attachViewHierarchy: false,
    // iPhone's own network breadcrumbs keep the query of every address, and a
    // crash report sends them without passing through the filter below.
    enableNetworkBreadcrumbs: false,
    beforeBreadcrumb: cleanBreadcrumb,
    beforeSend: (event) => {
      delete event.user;
      delete event.request;
      return event;
    },
  });
}

/** Reports an error that was caught and handled, when it is worth knowing about. */
export function reportError(error: unknown, where: string): void {
  if (!dsn) return;
  Sentry.captureException(error, { tags: { where } });
}

/** Wraps the root component. Returns it unchanged while reporting is off. */
export function withMonitoring<P extends Record<string, unknown>>(
  root: ComponentType<P>,
): ComponentType<P> {
  return dsn ? Sentry.wrap(root) : root;
}
