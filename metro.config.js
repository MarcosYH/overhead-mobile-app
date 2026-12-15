const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);
const WASM_ENTRY = './wasm/index.js';

config.resolver.resolveRequest = (context, moduleName, platform) =>
  moduleName === WASM_ENTRY && context.originModulePath.includes('satellite.js')
    ? { type: 'empty' }
    : context.resolveRequest(context, moduleName, platform);

module.exports = config;
