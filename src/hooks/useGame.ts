import { kv } from '../storage/kv';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { loadProfile, saveProfile, type Profile } from '../character/profile';
import * as P from '../character/pet';
import { scheduleSunset } from '../character/nag';
import { PROOF_LINES, provePickup } from '../character/plogging';
import { askOpenSettings } from '../character/permits';
import { doubt, loadDone, REWARD, saveDone, todaysQuests, type QuestCtx } from '../quests/daily';
import { farmCell, farmPoints, FARM_RADIUS_M } from '../places/farm';
import { distanceMeters, type LatLng } from '../utils/geo';
import { isFound, NOTES, pickHide } from '../character/hideSeek';

/**
 * 냥반 키우기 상태 한곳 모음: 기분·체통·친밀도, 간식·재료·소품, 프로필, 일일 퀘스트, 파밍, 노을 알림.
 * 전부 폰 안(폰 저장소). 무슨 일이 생기면 event로 냥반이 한마디 한다.
 */
export function useGame(opts: { steps: number; tracking: boolean; position: LatLng | null; fullness: number | null; checkinsToday: number }) {
  const { steps, tracking, position, fullness, checkinsToday } = opts;
  const [pet, setPet] = useState<P.PetState | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [done, setDone] = useState<string[]>([]);
  const [event, setEvent] = useState<{ text: string; at: number } | null>(null);
  const [sunsetOn, setSunsetOn] = useState(true);
  const petRef = useRef(pet);
  useEffect(() => {
    petRef.current = pet;
  });

  const shout = (text: string) => setEvent({ text, at: Date.now() });
  const update = useCallback((next: P.PetState) => {
    setPet(next);
    P.savePet(next).catch(() => {});
  }, []);

  useEffect(() => {
    P.loadPet().then((p) => setPet(P.tick(p, null)));
    loadProfile().then(setProfile);
    loadDone().then(setDone);
    kv.getItem('setting:sunset').then((v) => {
      const on = v !== 'off';
      setSunsetOn(on);
      scheduleSunset(on).catch(() => {});
    });
  }, []);

  // 1분마다 시간 흐름 반영 (기분·체통 감소, 가출 판정)
  useEffect(() => {
    const id = setInterval(() => petRef.current && setPet(P.tick(petRef.current, fullness)), 60_000);
    return () => clearInterval(id);
  }, [fullness]);

  // 걸음이 늘면 친밀도·간식·아침 체통·가출 복귀
  useEffect(() => {
    const p = petRef.current;
    if (!p) return;
    const r = P.onSteps(P.tick(p, fullness), steps, tracking);
    if (r.p !== p) update(r.p);
    if (r.text) shout(r.text);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [steps, tracking, pet === null]);

  // 파밍 포인트 밟기
  useEffect(() => {
    const p = petRef.current;
    if (!p || !position) return;
    const hit = farmPoints(position).find((f) => !p.farmed.includes(f.id) && distanceMeters(f, position) <= FARM_RADIUS_M);
    if (!hit) return;
    const r = P.farm(p, hit.id);
    if (r) {
      update(r.p);
      shout(r.text);
    }
  }, [position, update]);

  // 가출 숨바꼭질: 숨은 곳 40m 안에 들어오면 찾음
  useEffect(() => {
    const p = petRef.current;
    if (!p?.away || !p.hide || !position) return;
    // 위치 모를 때 정한 숨은 곳 → 처음 위치를 알면 근처(2km)로 다시 고른다 (여의도에 있는데 대흥에 숨으면 못 찾음)
    if (!p.hide.near) {
      update({ ...p, hide: { ...pickHide(p.hide.since, p.lastHide, position), easy: p.hide.easy } });
      return;
    }
    if (!isFound(p.hide, position)) return;
    const r = P.foundHim(p);
    update(r.p);
    shout(r.text);
  }, [position, update]);

  const onCheckIn = useCallback(
    (placeId: string) => {
      const p = petRef.current;
      if (!p) return;
      const r = P.onCheckIn(p, placeId);
      update(r.p);
      shout(r.text);
    },
    [update],
  );

  // 퀘스트 자동 완료
  const quests = useMemo(() => todaysQuests(pet?.day), [pet?.day]);
  const qctx: QuestCtx | null = pet
    ? { steps, checkins: checkinsToday, pickups: pet.pickups.length, farmed: pet.farmed.length, earlyWalk: pet.earlyBonusDay === pet.day }
    : null;
  const complete = useCallback(
    (id: string, rate = 1) => {
      const q = quests.find((x) => x.id === id);
      const p = petRef.current;
      if (!q || !p || done.includes(id)) return;
      const rw = q.good ? REWARD.good : REWARD.normal;
      const r = P.reward(p, Math.round(rw.xp * rate), { fame: rw.fame, dignity: Math.round(rw.dignity * rate) });
      update(r.p);
      const next = [...done, id];
      setDone(next);
      saveDone(next).catch(() => {});
      return r.text;
    },
    [done, update, quests],
  );
  useEffect(() => {
    if (!qctx) return;
    for (const q of quests) if (q.auto?.(qctx) && !done.includes(q.id)) {
      const text = complete(q.id);
      if (text) shout(q.good ? `착한 일 완료. ${text}` : text);
      break;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [qctx?.steps, qctx?.checkins, qctx?.pickups, qctx?.farmed, qctx?.earlyWalk, done]);

  /** 스스로 지우기: 증거는 안 받고 냥반이 의심만 한다 */
  const claim = (id: string) => {
    const d = doubt(tracking, steps);
    complete(id, d.rate);
    shout(d.line);
    return d;
  };

  const act = (fn: (p: P.PetState) => { p: P.PetState; text: string }) => {
    const p = petRef.current;
    if (!p) return;
    const r = fn(P.tick(p, fullness));
    update(r.p);
    shout(r.text);
  };

  // 파밍 포인트: 시간대(시)·격자 칸·주운 목록이 바뀔 때만 다시 계산 (지도 다시 그리기 줄이기)
  const hourKey = new Date().getHours();
  const cellKey = farmCell(position);
  const farmed = pet?.farmed;
  const farm = useMemo(() => farmPoints(position).filter((f) => !farmed?.includes(f.id)), [farmed, hourKey, cellKey]); // eslint-disable-line react-hooks/exhaustive-deps

  return {
    /** 안 되는 이유 등 냥반이 말풍선으로 한마디 */
    shout,
    pet,
    profile,
    event,
    quests,
    done,
    sunsetOn,
    farm,
    /** 가출 쪽지 (가출할 때마다 다름) */
    awayNote: pet?.hide ? NOTES[Math.floor(pet.hide.since / 60_000) % NOTES.length] : null,
    /** 그냥 길 알려줘 (보상 절반) */
    askWay: () => {
      const p = petRef.current;
      if (!p?.away || p.hide?.easy) return;
      update(P.easyMode(p));
      shout('길 물어보냐. 보상 반이다.');
    },
    /** 개발용: 지금 그 자리에서 찾은 셈 치기 */
    findNow: () => {
      const p = petRef.current;
      if (!p?.away) return;
      const r = P.foundHim(p);
      update(r.p);
      shout(r.text);
    },
    /** 개발용: 옷장 전부 열기 */
    unlockAll: () => {
      const p = petRef.current;
      if (!p) return;
      update(P.unlockAll(p));
      shout('다 줬다. 아껴 입어라.');
    },
    /** 개발용: 지금 가출시키기 */
    runAwayNow: () => {
      const p = petRef.current;
      if (!p || p.away) return;
      update(P.runAway(p));
      shout('찾지 마라. 진짜로.');
    },
    setSunset: (on: boolean) => {
      setSunsetOn(on);
      kv.setItem('setting:sunset', on ? 'on' : 'off').catch(() => {});
      scheduleSunset(on).catch(() => {});
    },
    saveProfile: (p: Profile) => {
      setProfile(p);
      saveProfile(p).catch(() => {});
    },
    onCheckIn,
    claim,
    petting: () => act((p) => P.pet(p)),
    feedSnack: (s: P.Snack) => act((p) => P.giveSnack(p, s)),
    /** 줍줍: 막혔으면 한마디, 아니면 카메라로 두 장 찍고 보상 */
    pickUp: async () => {
      const p = petRef.current;
      if (!p) return;
      const blocked = P.pickUpBlocked(p, tracking);
      if (blocked) return shout(blocked);
      const r = await provePickup();
      if (r === 'denied') askOpenSettings('camera');
      if (r !== 'ok') return shout(PROOF_LINES[r]);
      act((x) => P.pickUp(x, tracking));
    },
    craftSnack: (i: number) => act((p) => P.craftSnack(p, i)),
    craftItem: (id: string) => act((p) => P.craftItem(p, id)),
    toggleEquip: (id: string) => pet && update(P.toggleEquip(pet, id)),
  };
}

export type Game = ReturnType<typeof useGame>;
