import type * as Analytics from './analytics';

const mockFirebase = {
  getAnalytics: jest.fn(() => 'analytics'),
  logEvent: jest.fn(),
  setAnalyticsCollectionEnabled: jest.fn(),
};
jest.mock('@react-native-firebase/analytics', () => mockFirebase);

function loadWith(value: string | undefined): typeof Analytics {
  jest.resetModules();
  if (value === undefined) delete process.env.EXPO_PUBLIC_ANALYTICS_ENABLED;
  else process.env.EXPO_PUBLIC_ANALYTICS_ENABLED = value;
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  return require('./analytics');
}

describe('analytics', () => {
  beforeEach(() => jest.clearAllMocks());
  afterAll(() => delete process.env.EXPO_PUBLIC_ANALYTICS_ENABLED);

  it('never touches Firebase until it is switched on', () => {
    const { initAnalytics, track } = loadWith(undefined);
    initAnalytics();
    track('sign_up');
    expect(mockFirebase.getAnalytics).not.toHaveBeenCalled();
  });

  it('starts collecting and sends events once switched on', () => {
    const { initAnalytics, track } = loadWith('true');
    initAnalytics();
    track('purchase', { value: 5 });
    expect(mockFirebase.setAnalyticsCollectionEnabled).toHaveBeenCalledWith('analytics', true);
    expect(mockFirebase.logEvent).toHaveBeenCalledWith('analytics', 'purchase', { value: 5 });
  });

  it('warns instead of crashing when the build has no Firebase', () => {
    const warn = jest.spyOn(console, 'warn').mockImplementation(() => {});
    mockFirebase.getAnalytics.mockImplementationOnce(() => {
      throw new Error('No Firebase App');
    });
    expect(() => loadWith('true').track('login')).not.toThrow();
    expect(warn).toHaveBeenCalled();
    warn.mockRestore();
  });
});
