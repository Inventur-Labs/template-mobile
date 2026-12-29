// Leaves Firebase's native code out of the build until the project has its
// Firebase files (see firebase-files.js).
const { hasFirebaseFiles } = require('./firebase-files');

const off = { platforms: { android: null, ios: null } };

module.exports = {
  dependencies: hasFirebaseFiles()
    ? {}
    : { '@react-native-firebase/app': off, '@react-native-firebase/analytics': off },
};
