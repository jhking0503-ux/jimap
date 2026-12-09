/**
 * 일출·일몰 계산 (NOAA 간이식, 오차 1~2분). 외부 호출·키 없음.
 * SunCalc 라이브러리 대신 이 함수 하나로 충분해서 의존성을 늘리지 않았다.
 */
const rad = Math.PI / 180;

export function sunTimes(date: Date, lat: number, lng: number): { sunrise: Date; sunset: Date } {
  const start = Date.UTC(date.getFullYear(), 0, 0);
  const day = Math.floor((Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) - start) / 86_400_000);
  const g = ((2 * Math.PI) / 365) * (day - 1);
  const eqtime = 229.18 * (0.000075 + 0.001868 * Math.cos(g) - 0.032077 * Math.sin(g) - 0.014615 * Math.cos(2 * g) - 0.040849 * Math.sin(2 * g));
  const decl = 0.006918 - 0.399912 * Math.cos(g) + 0.070257 * Math.sin(g) - 0.006758 * Math.cos(2 * g) + 0.000907 * Math.sin(2 * g) - 0.002697 * Math.cos(3 * g) + 0.00148 * Math.sin(3 * g);
  const ha = Math.acos(Math.cos(90.833 * rad) / (Math.cos(lat * rad) * Math.cos(decl)) - Math.tan(lat * rad) * Math.tan(decl)) / rad;
  // sign: 1 = 일출, -1 = 일몰
  function utcMin(sign: number) {
    return 720 - 4 * (lng + sign * ha) - eqtime;
  }
  const base = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate());
  return { sunrise: new Date(base + utcMin(1) * 60_000), sunset: new Date(base + utcMin(-1) * 60_000) };
}
