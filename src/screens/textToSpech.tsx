import React, {useEffect, useState, useRef} from 'react';
import {
  View,
  StyleSheet,
  Text,
  Alert,
  ActivityIndicator,
  Dimensions,
  Platform,
  TouchableOpacity,
} from 'react-native';
import MapView, {Marker, Polyline, LongPressEvent, Region} from 'react-native-maps';
import * as Location from 'expo-location'; // Importamos Location
import * as Speech from 'expo-speech';
import {supabase} from '../services/supabase';
import {RouteProp} from '@react-navigation/native';
import {RootStackParamList} from '../../App';
import { createTourReport } from '../services/pdfReportGenerator';

// Coordenadas por defecto (centro de Sevilla)
const DEFAULT_CENTER: Region = {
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
  description?: string; // Campo opcional por si lo añades a la DB
};

type TourMapProps = {
  route: RouteProp<RootStackParamList, 'MapaDetallado'>;
};

export default function TourMapScreen({route}: TourMapProps) {
  const {id, tourTitle} = route.params;
  const [stops, setStops] = useState<Stop[]>([]);
  const [visitedStopIds, setVisitedStopIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedStop, setSelectedStop] = useState<Stop | null>(null);
  const [userLocationPermission, setUserLocationPermission] = useState(false);

  const mapRef = useRef<MapView>(null);

  // Pedir permisos de ubicación y cargar datos
  useEffect(() => {
    (async () => {
      // Permisos de ubicación
      let {status} = await Location.requestForegroundPermissionsAsync();
      if (status === 'granted') {
        setUserLocationPermission(true);
      } else {
        Alert.alert('Permiso denegado', 'No podremos mostrar tu ubicación en el mapa.');
      }

      // Cargar paradas
      await fetchStops();
      await fetchProgress();
    })();

    // Limpieza al salir
    return () => {
      Speech.stop();
    };
  }, [id]);

  // Ajustar cámara cuando haya paradas
  useEffect(() => {
    if (stops.length > 0 && mapRef.current) {
      const coords = stops.map(stop => ({
        latitude: Number(stop.latitude),
        longitude: Number(stop.longitude),
      }));

      // Retrasamos un poco el ajuste para dar tiempo al mapa a renderizarse
      setTimeout(() => {
        mapRef.current?.fitToCoordinates(coords, {
          edgePadding: {top: 50, right: 50, bottom: 200, left: 50}, // Bottom alto para dejar sitio a la tarjeta
          animated: true,
        });
      }, 500);
    }
  }, [stops]);

  async function fetchStops() {
    try {
      const {data, error} = await supabase
        .from('stops')
        .select('id, title, latitude, longitude') 
        .eq('tour_id', id)
        .order('stop_order');

      if (error) throw error;

      if (data) {
        setStops(data);
        speak(`Has iniciado el tour ${tourTitle}. Tienes ${data.length} paradas.`);
      }
    } catch (error: any) {
      Alert.alert('Error', 'No se pudieron cargar las paradas');
    } finally {
      setLoading(false);
    }
  }

  // --- Cargar paradas vistas ---
  const fetchProgress = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data, error } = await supabase
        .from('tour_progress')
        .select('stop_id')
        .eq('user_id', user.id)
        .eq('tour_id', id); // Filtramos por el tour actual

      if (error) throw error;

      if (data) {
        // Extraemos solo los IDs y actualizamos el estado
        const visitedIds = data.map(item => item.stop_id);
        setVisitedStopIds(visitedIds);
      }
    } catch (error) {
      console.log('Error cargando progreso:', error);
    }
  };

  // Helper para hablar (más seguro, sin IDs harcodeados)
  const speak = (text: string) => {
    Speech.stop(); // Parar lo anterior
    Speech.speak(text, {
      language: 'es-ES',
      rate: 0.9,
      pitch: 1.0,
      // No especificamos 'voice' ID para que use la nativa por defecto y no falle en iOS
    });
  };

  const speakStop = (text: string) => {
    Speech.stop();
    Speech.speak(text, {
      language: 'es-ES',
      rate: 0.9,
    });
  };

  const stopSpeech = () => {
    Speech.stop();
  };

  const handleMarkerPress = (stop: Stop) => {
    setSelectedStop(stop);
    speak(`Estás en: ${stop.title}`);
    
    // Opcional: Centrar mapa en el punto seleccionado
    mapRef.current?.animateToRegion({
        latitude: stop.latitude,
        longitude: stop.longitude,
        latitudeDelta: 0.005,
        longitudeDelta: 0.005,
    }, 500);
  };

  const handleMapPress = () => {
    // Si tocas el mapa (fuera de un marcador), deseleccionas
    setSelectedStop(null);
  };

  if (loading) {
    return (
      <View style={[styles.container, styles.center]}>
        <ActivityIndicator size="large" color="#0000ff" />
        <Text style={{marginTop: 10}}>Cargando ruta...</Text>
      </View>
    );
  }

// --- AÑADE ESTA FUNCIÓN QUE FALTA ---
  const handleCheckIn = async (stopId: string) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      // Comprobamos si ya estaba visitada
      const isVisited = visitedStopIds.includes(stopId);

      if (isVisited) {
        // --- CASO DESMARCAR (BORRAR) ---
        // 1. Optimista: Lo quitamos de la lista visual
        setVisitedStopIds(prev => prev.filter(id => id !== stopId));

        // 2. Borrar de Supabase
        const { error } = await supabase
          .from('tour_progress')
          .delete()
          .eq('user_id', user.id)
          .eq('stop_id', stopId);

        if (error) throw error;
        // No mostramos alerta al desmarcar para que sea rápido

      } else {
        // --- CASO MARCAR (GUARDAR) ---
        // 1. Optimista: Lo añadimos a la lista visual
        setVisitedStopIds(prev => [...prev, stopId]);

        // 2. Insertar en Supabase
        const { error } = await supabase.from('tour_progress').insert({
          user_id: user.id,
          stop_id: stopId,
          tour_id: id
        });

        if (error) throw error;
        Alert.alert("¡Genial!", "Parada completada ✅");
      }

    } catch (error) {
      console.log(error);
      // Rollback: Si falla, invertimos el cambio visual para que coincida con la realidad
      setVisitedStopIds(prev => {
        if (prev.includes(stopId)) return prev.filter(id => id !== stopId);
        return [...prev, stopId];
      });
      Alert.alert("Error", "No se pudo actualizar el progreso");
    }
  };

  // --- FUNCIÓN PARA GENERAR EL PDF ---
  const handleGenerateReport = async () => {
    try {
      // 1. Obtener datos del usuario
      const { data: { user } } = await supabase.auth.getUser();
      const userName = user?.email?.split('@')[0] || "Turista"; // Usamos la parte antes del @ como nombre

      // 2. Formatear los datos de las paradas para el PDF
      const stopsData = stops.map(stop => ({
        title: stop.title,
        description: stop.description || "Una parada increíble de Sevilla.", // Texto por defecto si no hay descripción
        // Si tu base de datos tiene imágenes, úsala aquí: image: stop.image_url
        visited: visitedStopIds.includes(stop.id)
      }));

      // 3. Generar el reporte
      await createTourReport(
        tourTitle, 
        userName,
        stopsData
      );

    } catch (error) {
      console.log("Error PDF:", error);
      Alert.alert("Error", "No se pudo generar el informe.");
    }
  };


  return (
    <View style={styles.container}>
      <MapView
        ref={mapRef}
        style={styles.map}
        initialRegion={DEFAULT_CENTER}
        showsUserLocation={userLocationPermission} // Muestra el punto azul
        showsMyLocationButton={true} // Botón para volver a mi ubicación
        onPress={handleMapPress} // Para cerrar la tarjeta de info
      >
        {stops.map((stop, index) => {
          const isSelected = selectedStop?.id === stop.id;

          return (
            <Marker
              key={stop.id}
              coordinate={{latitude: stop.latitude, longitude: stop.longitude}}
              title={stop.title}
              onPress={(e) => {
                  // Evita que el evento burbujee al mapa
                  e.stopPropagation(); 
                  handleMarkerPress(stop);
              }}
              pinColor={isSelected ? 'blue' : 'red'}
            />
          );
        })}

        <Polyline
          coordinates={stops.map(s => ({
            latitude: Number(s.latitude),
            longitude: Number(s.longitude),
          }))}
          strokeColor="#007AFF" // Azul iOS
          strokeWidth={4}
          lineDashPattern={[1]} // Línea sólida
        />
      </MapView>

      {/* BOTÓN FLOTANTE PARA PDF */}
      <TouchableOpacity 
        style={styles.pdfButton} 
        onPress={handleGenerateReport}
      >
        <Text style={{fontSize: 24}}>📄</Text>
      </TouchableOpacity>

      {/* Tarjeta de Información Flotante (Bottom Card) */}
      {selectedStop && (
      <View style={styles.infoCard}>
        <View style={styles.cardHeader}>
        <Text style={styles.cardTitle}>{selectedStop.title}</Text>
        
        {/* CONTENEDOR DE BOTONES DE AUDIO */}
        <View style={{flexDirection: 'row', gap: 10}}>
          
          {/* Botón PLAY */}
          <TouchableOpacity 
            onPress={() => speakStop(selectedStop.title)}
            style={styles.audioBtn}
          >
            <Text style={{fontSize: 20}}>🔊</Text>
          </TouchableOpacity>

          {/* Botón STOP (NUEVO) */}
          <TouchableOpacity 
            onPress={stopSpeech}
            style={[styles.audioBtn, {backgroundColor: '#ffdddd'}]} // Un color rojizo suave
          >
            <Text style={{fontSize: 20}}>⏹️</Text>
          </TouchableOpacity>

        </View>
      </View>

        <Text style={styles.cardSubtitle}>
          {visitedStopIds.includes(selectedStop.id) ? "✅ Visitado" : "❌ Pendiente"}
        </Text>

        {/* Botón de Check-in */}
        <TouchableOpacity 
          style={[
            styles.checkInButton, 
            // Si ya está visitado, cambiamos el color a rojo/gris
            visitedStopIds.includes(selectedStop.id) && { backgroundColor: '#FF3B30' }
          ]}
          onPress={() => handleCheckIn(selectedStop.id)}
        >
          <Text style={styles.checkInText}>
            {visitedStopIds.includes(selectedStop.id) 
              ? "Desmarcar Visita" 
              : "Marcar como Visitado"}
          </Text>
        </TouchableOpacity>
      </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  center: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  map: {
    width: Dimensions.get('window').width,
    height: Dimensions.get('window').height,
  },
  infoCard: {
    position: 'absolute',
    bottom: 30,
    left: 20,
    right: 20,
    backgroundColor: 'white',
    borderRadius: 15,
    padding: 20,
    // Sombras
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 5,
    color: '#333',
  },
  cardSubtitle: {
    fontSize: 14,
    color: '#666',
    marginBottom: 10,
  },
  cardHint: {
    fontSize: 12,
    color: '#007AFF',
    fontStyle: 'italic',
  },

  // 1. Cabecera de la tarjeta (Título + Botones de Audio)
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },

  // 2. Botones de Audio (Play/Stop)
  audioBtn: {
    backgroundColor: '#f0f0f0',
    width: 40,
    height: 40,
    borderRadius: 20, // Redondo
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 5, // Separación entre ellos
    elevation: 2, // Sombra suave
  },

  // 3. Botón de "Marcar como visitado"
  checkInButton: {
    backgroundColor: '#34C759', // Verde iOS
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 10,
    marginTop: 10,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
    elevation: 3,
  },

  // 4. Texto dentro del botón de check-in
  checkInText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },

  // 5. Botón flotante del PDF (Por si no lo tenías del paso anterior)
  pdfButton: {
    position: 'absolute',
    top: 50,
    right: 20,
    backgroundColor: 'white',
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    zIndex: 10,
  },
});