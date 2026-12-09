// https://docs.expo.dev/guides/using-eslint/
const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');

module.exports = defineConfig([
  expoConfig,
  {
    ignores: ['dist/*'],
  },
  {
    // 저장소·센서 값을 화면 상태로 옮기는 effect가 많아서 경고로만 둔다
    rules: { 'react-hooks/set-state-in-effect': 'warn' },
  },
]);
