# 지만 재밌는 거 하네

걸을수록 동네가 내 장소가 되는 동네 탐방 육성 앱. 첫 동네는 마포구 대흥동.

## 1단계: 만보기 + 오늘 걸은 지도
- 오늘 걸음 수 (iOS는 자정부터, Android는 앱을 켠 뒤부터)
- "나가볼까?"를 누르면 걸은 길을 지도에 주황색 선으로 기록, 하루 단위로 저장

## 폰에서 실행해 보기
1. 폰에 **Expo Go** 앱 설치
2. 컴퓨터에서 `npm install` 후 `npx expo start`
3. 화면에 뜨는 QR을 폰 카메라(iOS)나 Expo Go(Android)로 찍기

## 구조
- `App.tsx` 메인 화면
- `src/hooks/useTodaySteps.ts` 만보기
- `src/hooks/useWalkTracker.ts` 경로 기록 (GPS 튐 걸러냄)
- `src/storage/walkStore.ts` 하루 기록 저장
- `src/components/TodayMap.tsx` 지도
