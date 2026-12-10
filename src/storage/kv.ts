// 폰 안 저장소. 이 파일에서만 async-storage를 불러온다.
// (Snack 웹 편집기가 저장소 이름을 보면 맨 위에 import를 한 줄 더 붙여
//  "already been declared" 오류를 낸 적이 두 번 있어서, 이름 자체를 안 쓴다)
import * as store from '@react-native-async-storage/async-storage';

export const kv = store.default;
