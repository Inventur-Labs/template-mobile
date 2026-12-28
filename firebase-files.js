// Google Analytics needs Firebase's native code. It goes into the app only when
// both Firebase files are in this folder, so a project without analytics builds
// without any of it. Used by app.config.js and react-native.config.js.
const { existsSync } = require('node:fs');
const { join } = require('node:path');

const ANDROID_FILE = './google-services.json';
const IOS_FILE = './GoogleService-Info.plist';

/** True with both files, false with neither. One of the two is a mistake, so it throws. */
function hasFirebaseFiles(folder = __dirname) {
  const android = existsSync(join(folder, ANDROID_FILE));
  const ios = existsSync(join(folder, IOS_FILE));
  if (android !== ios) {
    throw new Error(
      `Google Analytics needs both Firebase files. Missing: ${android ? IOS_FILE : ANDROID_FILE}. See the README.`,
    );
  }
  return android;
}

module.exports = { ANDROID_FILE, IOS_FILE, hasFirebaseFiles };
