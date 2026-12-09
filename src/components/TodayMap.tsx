import MapView, { Polyline } from 'react-native-maps';
import { StyleSheet } from 'react-native';
import type { WalkPoint } from '../storage/walkStore';
import { DAEHEUNG_CENTER } from '../utils/geo';

type Props = { segments: WalkPoint[][] };

export function TodayMap({ segments }: Props) {
  const last = segments.flat().at(-1);
  const center = last ?? DAEHEUNG_CENTER;
  return (
    <MapView
      style={StyleSheet.absoluteFill}
      showsUserLocation
      initialRegion={{ ...center, latitudeDelta: 0.01, longitudeDelta: 0.01 }}
    >
      {segments
        .filter((s) => s.length > 1)
        .map((s, i) => (
          <Polyline key={i} coordinates={s} strokeWidth={6} strokeColor="#C6F432" />
        ))}
    </MapView>
  );
}
