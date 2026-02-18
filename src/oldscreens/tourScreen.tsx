import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, Button, StyleSheet, Image } from 'react-native';
import { supabase } from '../services/supabase';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../App';

type Tour = {
  id: string;
  title: string;
  city: string;
  language: string;
  cover_image?: string;
};

type Props = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'Tours'>;
};

export default function ToursScreen({ navigation }: Props) {
  const [tours, setTours] = useState<Tour[]>([]);

  useEffect(() => {
    fetchTours();
  }, []);

  async function fetchTours() {
    const { data, error } = await supabase
      .from('tours')
      .select('id, title, city, language, cover_image');

    if (!error && data) setTours(data);
  }

  return (
    <View style={{ flex: 1, padding: 10 }}>
      <FlatList
        data={tours}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={styles.card}>
            {item.cover_image && (
              <Image source={{ uri: item.cover_image }} style={styles.image} />
            )}
            <Text style={styles.title}>{item.title}</Text>
            <Text>{item.city} - {item.language}</Text>
            <Button 
              title="Ver Mapa" 
              onPress={() => navigation.navigate('TourMap', { tourId: item.id })} 
            />
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  card: { marginBottom: 15, padding: 10, backgroundColor: '#f5f5f5', borderRadius: 8 },
  title: { fontSize: 16, fontWeight: 'bold' },
  image: { width: '100%', height: 150, borderRadius: 8, marginBottom: 10 },
});