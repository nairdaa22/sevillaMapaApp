import React, {useEffect, useState, useLayoutEffect, useCallback} from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  Image,
  ActivityIndicator,
  TouchableOpacity,
  Alert,
  RefreshControl, // Importante para recargar
  Button,
} from 'react-native';
import {supabase} from '../services/supabase';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {RootStackParamList} from '../../App';

type Tour = {
  id: string;
  title: string;
  city: string;
  language: string;
  cover_image?: string;
  //price: number;
};

type Props = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'Tours'>;
};

export default function ToursScreen({navigation}: Props) {
  const [tours, setTours] = useState<Tour[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Configurar el botón de Logout en la cabecera y el CRUD de paradas
  useLayoutEffect(() => {
    navigation.setOptions({
      

      headerLeft: () => (
        <Image
          style={{ width: 40, height: 40 }} // marginLeft para que no toque el borde de la pantalla
          source={{ uri: 'https://graficatessen.es/wp-content/uploads/2017/08/giralda.jpg' }}
          resizeMode="contain"
        />
      ),
      
      headerRight: () => (
        <View style={{flexDirection: 'row', gap: 10}}>
          {/* Botón Admin */}
          <Button 
            onPress={() => navigation.navigate('ManageTours')} 
            title="Admin" 
            color="orange" 
          />
          {/* Botón Salir */}
          <Button onPress={handleLogout} title="Salir" color="#ff4444" />
        </View>
      ),
    });
  }, [navigation]);

  const handleLogout = async () => {
    const {error} = await supabase.auth.signOut();
    if (!error) {
      navigation.replace('Register');
    } else {
      Alert.alert('Error', 'No se pudo cerrar sesión');
    }
  };

  // Carga inicial de datos
  useEffect(() => {
    fetchTours();
  }, []);

  const fetchTours = async () => {
    try {
      const {data, error} = await supabase
        .from('tours')
        .select('id, title, city, language, cover_image') // , price
        .order('title', {ascending: true}); // Ordenamos alfabéticamente

      if (error) throw error;
      if (data) setTours(data);
    } catch (error: any) {
      Alert.alert('Error al cargar tours', error.message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  //  Función para el "Pull to Refresh"
  const onRefresh = useCallback(() => {
    setRefreshing(true);
    fetchTours();
  }, []);

  // Renderizado de cada item
  const renderItem = ({item}: {item: Tour}) => (
    <View style={styles.card}>
      {/* Imagen con fallback por si viene vacía */}
      <Image
        source={{
          uri: item.cover_image
            ? item.cover_image
            : 'https://media.istockphoto.com/id/871168786/es/foto/viajero-mujer-con-morral-comprueba-el-mapa-para-buscar-direcciones-en-zona-de-desierto.jpg?s=612x612&w=0&k=20&c=LHDAF7jjr2x275oaCmgRd67QPhw8rAnQcGBpkajoNd0=', // Imagen por defecto
        }}
        style={styles.image}
        resizeMode="cover"
      />
      <View style={styles.cardContent}>
        <View style={styles.headerRow}>
          <Text style={styles.title}>{item.title}</Text>
          {/*<Text style={styles.price}>{item.price}€</Text>*/}
        </View>
        
        <Text style={styles.subtitle}>
          📍 {item.city} • 🗣 {item.language}
        </Text>

        <View style={{gap: 10}}> 
            <TouchableOpacity
              style={styles.button}
              onPress={() => navigation.navigate('MapaDetallado', {id: item.id, tourTitle: item.title})}
            >
              <Text style={styles.buttonText}>Comenzar Ruta</Text>
            </TouchableOpacity>

          
            <Button
              title="Administrar paradas"
              color="orange"
              onPress={() => navigation.navigate('ManageStops', {
                tourId: item.id,     // Aquí SI existe item
                tourTitle: item.title
              })}
            />
          </View>
        
      </View>
    </View>
  );

  // Render principal
  if (loading && !refreshing) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#0000ff" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={tours}
        keyExtractor={item => item.id}
        renderItem={renderItem}
        contentContainerStyle={{padding: 10}}
        // Componente para cuando la lista está vacía
        ListEmptyComponent={
          <Text style={styles.emptyText}>No hay tours disponibles en este momento.</Text>
        }
        // Control de refresco
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        
      />
      
      
    </View>
  );
}

const styles = StyleSheet.create({
  container: {flex: 1, backgroundColor: '#f0f2f5'},
  centerContainer: {flex: 1, justifyContent: 'center', alignItems: 'center'},
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3, // Sombra para Android
    overflow: 'hidden',
  },
  image: {
    width: '100%',
    height: 180,
  },
  cardContent: {
    padding: 15,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 5,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    flex: 1,
  },
  price: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#2e7d32', // Verde oscuro
  },
  subtitle: {
    fontSize: 14,
    color: '#666',
    marginBottom: 15,
  },
  button: {
    backgroundColor: '#007AFF',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  buttonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 16,
  },
  emptyText: {
    textAlign: 'center',
    marginTop: 50,
    fontSize: 16,
    color: '#888',
  },
});