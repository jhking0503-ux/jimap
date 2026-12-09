import * as Notifications from 'expo-notifications';
import { msUntil } from './hunger';
import { sunTimes } from '../weather/sun';
import { DAEHEUNG_CENTER } from '../utils/geo';

/**
 * 듀오링고식 조르기: 배가 고파지는 시점에 맞춰 로컬 알림을 미리 예약한다 (서버 없음, 무료).
 * 앱을 열 때마다 전부 지우고 다시 예약. 밤 11시~아침 8시는 아침 8시로 미룬다.
 */
const NAGS = [
  { below: 30, title: '골목 냥반', body: '배 속이 시베리아다. 밥은 밖에 있느니라.' },
  { below: 15, title: '골목 냥반', body: '아직도 집이냐. 분식집 앞에서 기다리마.' },
  { below: 1, title: '골목 냥반', body: '…굶은 양반은 체통도 없다. 딱 10분만 걷자.' },
];

Notifications.setNotificationHandler({
  handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: false, shouldSetBadge: false }),
});

function politeTime(at: number): number {
  const d = new Date(at);
  const h = d.getHours();
  if (h >= 23 || h < 8) {
    if (h >= 23) d.setDate(d.getDate() + 1);
    d.setHours(8, 0, 0, 0);
  }
  return d.getTime();
}

export async function scheduleNags(fullness: number) {
  const perm = await Notifications.requestPermissionsAsync();
  if (!perm.granted) return;
  const now = Date.now();
  let last = 0;
  for (const [i, n] of NAGS.entries()) {
    await Notifications.cancelScheduledNotificationAsync(`nag-${i}`).catch(() => {});
    let at = politeTime(now + Math.max(msUntil(fullness, n.below), 10 * 60_000));
    if (at <= last) at = last + 60 * 60_000; // 같은 시각에 몰리지 않게 1시간 간격
    last = at;
    await Notifications.scheduleNotificationAsync({
      identifier: `nag-${i}`,
      content: { title: n.title, body: n.body },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: at },
    });
  }
}

const SUNSET_LINES = ['노을 40분 전. 숲길로 나와라.', '해 진다. 오늘 하늘은 공짜다.', '노을 보러 가자. 뛰지 말고 지금 나와라.'];

/** 노을 알림: 대흥동 일몰 40분 전 (오늘 지났으면 내일). 계산은 폰에서, 비용 없음 */
export async function scheduleSunset(enabled: boolean) {
  await Notifications.cancelScheduledNotificationAsync('sunset').catch(() => {});
  if (!enabled) return;
  const perm = await Notifications.getPermissionsAsync();
  if (!perm.granted) return;
  const d = new Date();
  let at = sunTimes(d, DAEHEUNG_CENTER.latitude, DAEHEUNG_CENTER.longitude).sunset.getTime() - 40 * 60_000;
  if (at < Date.now() + 5 * 60_000) {
    d.setDate(d.getDate() + 1);
    at = sunTimes(d, DAEHEUNG_CENTER.latitude, DAEHEUNG_CENTER.longitude).sunset.getTime() - 40 * 60_000;
  }
  await Notifications.scheduleNotificationAsync({
    identifier: 'sunset',
    content: { title: '골목 냥반', body: SUNSET_LINES[Math.floor(Math.random() * SUNSET_LINES.length)] },
    trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: at },
  });
}
