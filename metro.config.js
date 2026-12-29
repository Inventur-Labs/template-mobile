// Expo's defaults, plus the ids Sentry uses to match an error to its source map.
const { getSentryExpoConfig } = require('@sentry/react-native/metro');

module.exports = getSentryExpoConfig(__dirname);
