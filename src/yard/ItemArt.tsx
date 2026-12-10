import Svg, { Circle, Ellipse, Line, Path, Rect } from 'react-native-svg';

/**
 * 꾸미기 소품을 마당 그림체로 작게 그린다 (고동 외곽선, 납작한 색).
 * 옷 입은 냥반 그림(GPT)이 오기 전까지 냥반 그림 위에 겹쳐 그리는 임시 그림.
 */
const L = '#30231E';
const W = 2.2;

export function ItemArt({ id, size }: { id: string; size: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 40 40">
      {ART[id] ?? null}
    </Svg>
  );
}

const ART: Record<string, React.ReactNode> = {
  // 병뚜껑 방울: 노란 방울 + 끈
  bell: (
    <>
      <Path d="M8 10 Q20 18 32 10" stroke={L} strokeWidth={W} fill="none" strokeLinecap="round" />
      <Circle cx={20} cy={24} r={9} fill="#E9B949" stroke={L} strokeWidth={W} />
      <Line x1={14} y1={26} x2={26} y2={26} stroke={L} strokeWidth={W} strokeLinecap="round" />
      <Circle cx={20} cy={30} r={1.6} fill={L} />
    </>
  ),
  // 전단지 목도리: 둘러 감은 띠 + 늘어진 끝
  scarf: (
    <>
      <Path d="M5 14 Q20 24 35 14 L35 21 Q20 31 5 21 Z" fill="#C8634B" stroke={L} strokeWidth={W} strokeLinejoin="round" />
      <Path d="M24 24 L28 37 L22 37 L20 25 Z" fill="#C8634B" stroke={L} strokeWidth={W} strokeLinejoin="round" />
      <Line x1={12} y1={19} x2={12} y2={23} stroke="#F6E0D0" strokeWidth={1.6} />
      <Line x1={20} y1={21} x2={20} y2={25} stroke="#F6E0D0" strokeWidth={1.6} />
    </>
  ),
  // 가출 손수건: 크림색 삼각 두건
  kerchief: (
    <>
      <Path d="M6 12 L34 12 L20 32 Z" fill="#F6E0D0" stroke={L} strokeWidth={W} strokeLinejoin="round" />
      <Circle cx={15} cy={16} r={1.6} fill="#BC957C" />
      <Circle cx={24} cy={16} r={1.6} fill="#BC957C" />
      <Circle cx={20} cy={23} r={1.6} fill="#BC957C" />
    </>
  ),
  // 합죽선: 펼친 부채
  fan: (
    <>
      <Path d="M20 34 L4 14 Q20 2 36 14 Z" fill="#F6E0D0" stroke={L} strokeWidth={W} strokeLinejoin="round" />
      <Line x1={20} y1={34} x2={12} y2={9} stroke="#9E7866" strokeWidth={1.4} />
      <Line x1={20} y1={34} x2={20} y2={7} stroke="#9E7866" strokeWidth={1.4} />
      <Line x1={20} y1={34} x2={28} y2={9} stroke="#9E7866" strokeWidth={1.4} />
      <Circle cx={20} cy={33} r={2.2} fill="#5D463E" stroke={L} strokeWidth={1.2} />
    </>
  ),
  // 돋보기
  glasses: (
    <>
      <Line x1={26} y1={26} x2={36} y2={36} stroke="#73584D" strokeWidth={5} strokeLinecap="round" />
      <Line x1={26} y1={26} x2={36} y2={36} stroke={L} strokeWidth={1.2} strokeLinecap="round" />
      <Circle cx={17} cy={17} r={11} fill="#DCEBEE" stroke={L} strokeWidth={W} />
      <Path d="M11 14 Q13 10 17 10" stroke="#FCF3EC" strokeWidth={2} fill="none" strokeLinecap="round" />
    </>
  ),
  // 청사초롱: 위 파랑, 아래 빨강
  lantern: (
    <>
      <Line x1={20} y1={2} x2={20} y2={8} stroke={L} strokeWidth={W} />
      <Rect x={13} y={7} width={14} height={3} fill="#5D463E" stroke={L} strokeWidth={1.4} />
      <Path d="M11 10 L29 10 L29 20 L11 20 Z" fill="#4D6A9A" stroke={L} strokeWidth={W} strokeLinejoin="round" />
      <Path d="M11 20 L29 20 L29 30 L11 30 Z" fill="#C2503A" stroke={L} strokeWidth={W} strokeLinejoin="round" />
      <Rect x={13} y={30} width={14} height={3} fill="#5D463E" stroke={L} strokeWidth={1.4} />
      <Line x1={20} y1={33} x2={20} y2={38} stroke="#C2503A" strokeWidth={2} />
    </>
  ),
  // 동네 인장: 빨간 도장
  seal: (
    <>
      <Rect x={13} y={4} width={14} height={18} rx={3} fill="#9E7866" stroke={L} strokeWidth={W} />
      <Rect x={8} y={22} width={24} height={13} rx={2} fill="#C2503A" stroke={L} strokeWidth={W} />
      <Ellipse cx={20} cy={28.5} rx={6} ry={3} fill="none" stroke="#FCF3EC" strokeWidth={1.6} />
    </>
  ),
};
