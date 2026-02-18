import React, {useEffect, useState} from 'react';
import {View, StyleSheet, Text, Alert} from 'react-native';
import MapView, {Marker} from 'react-native-maps';
import {supabase} from '../services/supabase';
import {RouteProp} from '@react-navigation/native';
import {RootStackParamList} from '../../App';
import {Region} from 'react-native-maps';
import {Polyline} from 'react-native-maps';
import { LongPressEvent } from 'react-native-maps';

const SEVILLA_CENTER: Region = {
  latitude: 37.3891,
  longitude: -5.9845,
  latitudeDelta: 0.02,
  longitudeDelta: 0.02,
};

type Stop = {
  id: string;
  title: string;
  latitude: number;
  longitude: number;
};

type TourMapProps = {
  route: RouteProp<RootStackParamList, 'MapaDetallado'>;
};

export default function TourMapScreen({route}: TourMapProps) {
  const {id, tourTitle} = route.params;
  const [stops, setStops] = useState<Stop[]>([]);

  const [selectedId, setSelectedId] = useState<string | null>(null);

  useEffect(() => {
    fetchStops();
  }, [id]);

  async function fetchStops() {
    const {data, error} = await supabase
      .from('stops')
      .select('id, title, latitude, longitude')
      .eq('tour_id', id)
      .order('stop_order');

    if (!error && data) setStops(data);
  }

//  Definimos la función para manejar el evento, tipando el argumento 'e'
  const handleLongPress = (e: LongPressEvent) => {
    // Extraemos las coordenadas del evento nativo
    const {latitude, longitude} = e.nativeEvent.coordinate;

    Alert.alert(
      'Nuevo punto detectado',
      `Lat: ${latitude}\nLon: ${longitude}`,
      [{text: 'OK'}]
    );
  };


  {
    //stops.length === 0
  }
  if (!stops.length || !stops[0] || !stops[0]?.longitude) {
    return (
      <View style={styles.container}>
        <Text>Cargando paradas...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.headerContainer}>
        <Text style={styles.headerTitle}>{tourTitle}</Text>
      </View>

      <MapView 
        style={styles.map} 
        initialRegion={SEVILLA_CENTER}
        //  Conectamos el evento al mapa
        onLongPress={handleLongPress}
      >
        {stops.map(stop => (
          <Marker
            key={`${stop.id}-${selectedId}`}
            coordinate={{latitude: stop.latitude, longitude: stop.longitude}}
            title={stop.title}
            onPress={() => setSelectedId(stop.id)}
            pinColor={stop.id === selectedId ? 'blue' : 'red'}
          />
        ))}
        <Polyline
          coordinates={stops.map(stop => ({
            latitude: Number(stop.latitude),
            longitude: Number(stop.longitude),
          }))}
          strokeColor="blue"
          strokeWidth={3}
        />
      </MapView>
    </View>
  );
}

const styles = StyleSheet.create({
  // Contenedor principal: ocupa toda la pantalla
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },

  // El mapa debe expandirse (flex: 1) para ocupar todo el espacio SOBRANTE
  map: {
    flex: 1,
  },
  // Estilos del encabezado
  headerContainer: {
    padding: 15,
    backgroundColor: 'white',
    borderBottomWidth: 1,
    borderBottomColor: '#ddd',
    alignItems: 'center', // Centra el texto horizontalmente
    zIndex: 1, // Asegura que quede por encima si hubiera superposición
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
});
