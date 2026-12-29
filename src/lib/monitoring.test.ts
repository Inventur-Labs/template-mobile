import { cleanBreadcrumb } from './monitoring';

jest.mock('@sentry/react-native', () => ({}));

describe('cleanBreadcrumb', () => {
  it('drops console output and taps', () => {
    expect(cleanBreadcrumb({ category: 'console', message: 'typed text' })).toBeNull();
    expect(cleanBreadcrumb({ category: 'touch', message: 'Send to Ana' })).toBeNull();
  });

  it('keeps the address of a request without its query', () => {
    const crumb = cleanBreadcrumb({
      category: 'xhr',
      data: { url: 'https://x.supabase.co/rest/v1/profiles?email=eq.a@b.co', status_code: 500 },
    });
    expect(crumb?.data).toEqual({
      url: 'https://x.supabase.co/rest/v1/profiles',
      status_code: 500,
    });
  });
});
