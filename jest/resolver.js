const worklets = require('react-native-worklets/jest/resolver');

// Reanimated's phone-only startup file does not run in Jest, so use its plain
// JavaScript one. Worklets ships a resolver that does the same for its own files.
module.exports = (request, options) => {
  if (request === './initializers' && options.basedir.includes('react-native-reanimated')) {
    const extensions = options.extensions.filter((extension) => !extension.includes('native'));
    return worklets(request, { ...options, extensions });
  }
  return worklets(request, options);
};
