// 저장소 파일로 Expo Snack을 게시한다. 사용: node pub.js <repo dir> "<이름>"
const path = require('path');
const fs = require('fs');
const { execSync } = require('child_process');
const { Snack } = require('/tmp/snackpub/node_modules/snack-sdk');
const repo = process.argv[2];
const name = process.argv[3] || '지만 재밌는 거 하네';
const list = execSync('git ls-files -co --exclude-standard', { cwd: repo }).toString().split('\n').filter((f) => /\.(tsx?|json)$/.test(f) && !/^(package(-lock)?|tsconfig|eslint|index\.ts$|\.)/.test(f));
const files = {};
for (const f of list) if (fs.existsSync(path.join(repo, f))) files[f] = { type: 'CODE', contents: fs.readFileSync(path.join(repo, f), 'utf8') };
const pkg = JSON.parse(fs.readFileSync(path.join(repo, 'package.json'), 'utf8'));
const dependencies = {};
for (const d of ['expo-sensors', 'expo-location', '@react-native-async-storage/async-storage', 'react-native-safe-area-context', 'expo-status-bar', 'expo-notifications', 'expo-image-picker', 'react-native-svg', 'react-native-gesture-handler'])
  dependencies[d] = { version: pkg.dependencies[d] };
// snackager가 react-native-svg 15.16.0을 못 묶어서 Snack에서만 15.15.3 사용
dependencies['react-native-svg'] = { version: '15.15.3' };
(async () => {
  // 게시 전 검사: 같은 import 줄이 두 번 있으면 멈춘다 (폰에서 'already been declared' 오류 방지)
  for (const [f, v] of Object.entries(files)) {
    const imps = v.contents.split('\n').filter((l) => /^import\s/.test(l));
    const names = imps.map((l) => (l.replace(/^import\s+type\s+/, "import ").match(/^import\s+([A-Za-z_$][\w$]*)\s+from/) || [])[1]).filter(Boolean);
    const dup = names.find((n, i) => names.indexOf(n) !== i) || imps.find((l, i) => imps.indexOf(l) !== i);
    if (dup) { console.error('DUPLICATE IMPORT in', f, ':', dup); process.exit(2); }
  }
  for (const [f, v] of Object.entries(files)) if (/AsyncStorage/.test(v.contents)) { console.error('AsyncStorage name found in', f, '(use src/storage/kv)'); process.exit(2); }
  // Snack 편집기 파서가 못 읽는 문법: 숫자 리터럴 유니온 타입 (예: 1 | 2, 1 | -1)
  for (const [f, v] of Object.entries(files)) {
    if (!/\.tsx?$/.test(f)) continue;
    const m = v.contents.match(/[:<,(]\s*-?\d+(\s*\|\s*-?\d+)+\s*[;,)}>=]/);
    if (m) { console.error('Numeric literal union type in', f, ':', m[0], '(use number)'); process.exit(2); }
  }
  // Snack 웹 편집기가 첫 import 줄을 한 번 더 붙이는 일이 있어, 진입 파일의 첫 import는 부작용 import여야 한다
  for (const f of ['App.tsx', 'src/AppRoot.tsx']) {
    const first = files[f].contents.split('\n').find((l) => /^import /.test(l));
    if (!/^import '[^']+';$/.test(first || '')) { console.error('First import of', f, 'must be a side-effect import:', first); process.exit(2); }
  }
  if (!/export default/.test(files['App.tsx'].contents)) { console.error('App.tsx has no default export'); process.exit(2); }
  const snack = new Snack({ name, description: '대흥동 산책 + 냥반 키우기', sdkVersion: '58.0.0', files, dependencies });
  const t0 = Date.now();
  while (Date.now() - t0 < 180000) {
    const st = snack.getState();
    const deps = Object.entries(st.dependencies);
    const errs = deps.filter(([, d]) => d.error);
    if (errs.length) { console.error('dep errors', errs.map(([k, d]) => k + ': ' + d.error.message)); break; }
    if (deps.every(([, d]) => d.handle)) break;
    await new Promise((r) => setTimeout(r, 2000));
  }
  const res = await snack.saveAsync();
  console.log(JSON.stringify(res));
  process.exit(0);
})().catch((e) => { console.error(e); process.exit(1); });
