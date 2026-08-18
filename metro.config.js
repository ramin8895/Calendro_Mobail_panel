// Learn more: https://docs.expo.dev/guides/customizing-metro/
const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// Windows dev machines run out of heap with the default worker count.
// Pair this with: set NODE_OPTIONS=--max-old-space-size=4096
config.maxWorkers = 2;

module.exports = config;