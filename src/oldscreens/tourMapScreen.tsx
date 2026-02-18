import React, { useEffect, useState } from 'react';
import { View, StyleSheet, Text } from 'react-native';
import MapView, { Marker } from 'react-native-maps';
import { supabase } from '../services/supabase';
import { RouteProp } from '@react-navigation/native';
import { RootStackParamList } from '../../App';

type Stop = {
  id: string;
  title: string;
  latitude: number;
  longitude: number;
};

type TourMapProps = {
  route: RouteProp<RootStackParamList, 'TourMap'>;
};

export default function TourMapScreen({ route }: TourMapProps) {
  const { tourId } = route.params;
  const [stops, setStops] = useState<Stop[]>([]);

  useEffect(() => {
    fetchStops();
  }, [tourId]);

  async function fetchStops() {
    const { data, error } = await supabase
      .from('stops')
      .select('id, title, latitude, longitude')
      .eq('tour_id', tourId)
      .order('stop_order');

    if (!error && data) setStops(data);
  }

  if (stops.length === 0) {
    return <View style={styles.container}><Text>Cargando paradas...</Text></View>;
  }

  return (
    <MapView
      style={styles.map}
      initialRegion={{
        latitude: stops[0].latitude,
        longitude: stops[0].longitude,
        latitudeDelta: 0.02,
        longitudeDelta: 0.02,
      }}
    >
      {stops.map((stop) => (
        <Marker
          key={stop.id}
          coordinate={{ latitude: stop.latitude, longitude: stop.longitude }}
          title={stop.title}
        />
      ))}
    </MapView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  map: { flex: 1 },
});
