// Adds the native parts of Sentry and Google Analytics to app.json, only when a
// project has set them up (ADR-002). Everything else belongs in app.json.
const { ANDROID_FILE, IOS_FILE, hasFirebaseFiles } = require('./firebase-files');

module.exports = ({ config }) => {
  const plugins = [...(config.plugins ?? [])];
  const organization = process.env.SENTRY_ORG;
  const project = process.env.SENTRY_PROJECT;

  // Uploads source maps in EAS builds. Needs SENTRY_AUTH_TOKEN there too.
  if (organization && project) {
    plugins.push([
      '@sentry/react-native/expo',
      { organization, project, url: 'https://sentry.io/' },
    ]);
  }

  if (!hasFirebaseFiles()) return { ...config, plugins };

  plugins.push(
    '@react-native-firebase/app',
    ['@react-native-firebase/analytics', { ios: { withoutAdIdSupport: true } }],
    // Firebase's iOS packages need dynamic frameworks.
    ['expo-build-properties', { ios: { useFrameworks: 'dynamic' } }],
  );

  return {
    ...config,
    plugins,
    // Tells src/lib/analytics.ts that this build has Firebase in it.
    extra: { ...config.extra, firebase: true },
    ios: { ...config.ios, googleServicesFile: IOS_FILE },
    android: {
      ...config.android,
      googleServicesFile: ANDROID_FILE,
      // No advertising ID, so the store privacy answers stay simple.
      blockedPermissions: [
        ...(config.android?.blockedPermissions ?? []),
        'com.google.android.gms.permission.AD_ID',
      ],
    },
  };
};
