import React, {useEffect, useState} from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  TextInput,
  Modal,
  StyleSheet,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import {supabase} from '../services/supabase';
import {NativeStackScreenProps} from '@react-navigation/native-stack';
import {RootStackParamList} from '../../App';
import {Ionicons} from '@expo/vector-icons'; // Asegúrate de tener esto instalado

type Props = NativeStackScreenProps<RootStackParamList, 'ManageStops'>;

type Stop = {
  id: string;
  title: string;
  latitude: number;
  longitude: number;
  stop_order: number;
  description?: string;
};

export default function ManageStopsScreen({route, navigation}: Props) {
  const {tourId, tourTitle} = route.params;
  const [stops, setStops] = useState<Stop[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Estado para el Modal (Formulario)
  const [modalVisible, setModalVisible] = useState(false);
  const [editingStop, setEditingStop] = useState<Stop | null>(null);
  
  // Campos del formulario
  const [title, setTitle] = useState('');
  const [lat, setLat] = useState('');
  const [lon, setLon] = useState('');
  const [order, setOrder] = useState('');

  useEffect(() => {
    fetchStops();
    navigation.setOptions({ title: `Editar: ${tourTitle}` });
  }, []);

  // --- READ ---
  const fetchStops = async () => {
    setLoading(true);
    const {data, error} = await supabase
      .from('stops')
      .select('*')
      .eq('tour_id', tourId)
      .order('stop_order', {ascending: true});

    if (error) Alert.alert('Error', error.message);
    else setStops(data || []);
    setLoading(false);
  };

  // --- DELETE ---
  const handleDelete = (id: string) => {
    Alert.alert('Confirmar', '¿Borrar esta parada?', [
      {text: 'Cancelar', style: 'cancel'},
      {
        text: 'Borrar',
        style: 'destructive',
        onPress: async () => {
          const {error} = await supabase.from('stops').delete().eq('id', id);
          if (error) Alert.alert('Error', error.message);
          else fetchStops(); // Recargar lista
        },
      },
    ]);
  };

  // Preparar formulario para CREAR
  const openCreateModal = () => {
    setEditingStop(null);
    setTitle('');
    setLat('');
    setLon('');
    setOrder((stops.length + 1).toString()); // Sugerir el siguiente número
    setModalVisible(true);
  };

  // Preparar formulario para EDITAR
  const openEditModal = (stop: Stop) => {
    setEditingStop(stop);
    setTitle(stop.title);
    setLat(stop.latitude.toString());
    setLon(stop.longitude.toString());
    setOrder(stop.stop_order.toString());
    setModalVisible(true);
  };

  // --- CREATE & UPDATE ---
  const handleSave = async () => {
    if (!title || !lat || !lon) {
      Alert.alert('Error', 'Rellena todos los campos');
      return;
    }

    const payload = {
      tour_id: tourId,
      title,
      latitude: parseFloat(lat),
      longitude: parseFloat(lon),
      stop_order: parseInt(order) || 0,
    };

    try {
      if (editingStop) {
        // UPDATE
        const {error} = await supabase
          .from('stops')
          .update(payload)
          .eq('id', editingStop.id);
        if (error) throw error;
      } else {
        // CREATE
        const {error} = await supabase.from('stops').insert([payload]);
        if (error) throw error;
      }
      
      setModalVisible(false);
      fetchStops(); // Recargar lista
    } catch (error: any) {
      Alert.alert('Error al guardar', error.message);
    }
  };

  const renderItem = ({item}: {item: Stop}) => (
    <View style={styles.card}>
      <View style={styles.cardInfo}>
        <Text style={styles.orderBadge}>#{item.stop_order}</Text>
        <View>
          <Text style={styles.cardTitle}>{item.title}</Text>
          <Text style={styles.cardSub}>
            {item.latitude.toFixed(4)}, {item.longitude.toFixed(4)}
          </Text>
        </View>
      </View>
      <View style={styles.actions}>
        <TouchableOpacity onPress={() => openEditModal(item)} style={styles.editBtn}>
          <Ionicons name="pencil" size={20} color="white" />
        </TouchableOpacity>
        <TouchableOpacity onPress={() => handleDelete(item.id)} style={styles.deleteBtn}>
          <Ionicons name="trash" size={20} color="white" />
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      {loading ? (
        <ActivityIndicator size="large" color="#0000ff" style={{marginTop: 20}} />
      ) : (
        <FlatList
          data={stops}
          keyExtractor={item => item.id}
          renderItem={renderItem}
          contentContainerStyle={{padding: 20, paddingBottom: 80}}
        />
      )}

      {/* Botón Flotante para Añadir */}
      <TouchableOpacity style={styles.fab} onPress={openCreateModal}>
        <Ionicons name="add" size={30} color="white" />
      </TouchableOpacity>

      {/* MODAL (Formulario) */}
      <Modal visible={modalVisible} animationType="slide" transparent={true}>
        <KeyboardAvoidingView 
           behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
           style={styles.modalContainer}
        >
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>
              {editingStop ? 'Editar Parada' : 'Nueva Parada'}
            </Text>

            <TextInput
              placeholder="Título (ej: La Giralda)"
              value={title}
              onChangeText={setTitle}
              style={styles.input}
            />
            <View style={styles.row}>
              <TextInput
                placeholder="Latitud (ej: 37.38)"
                value={lat}
                onChangeText={setLat}
                keyboardType="numeric"
                style={[styles.input, {flex: 1, marginRight: 5}]}
              />
              <TextInput
                placeholder="Longitud (ej: -5.98)"
                value={lon}
                onChangeText={setLon}
                keyboardType="numeric"
                style={[styles.input, {flex: 1, marginLeft: 5}]}
              />
            </View>
            <TextInput
              placeholder="Orden (ej: 1)"
              value={order}
              onChangeText={setOrder}
              keyboardType="numeric"
              style={styles.input}
            />

            <View style={styles.modalButtons}>
              <TouchableOpacity 
                style={[styles.btn, styles.btnCancel]} 
                onPress={() => setModalVisible(false)}
              >
                <Text style={styles.btnText}>Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={[styles.btn, styles.btnSave]} 
                onPress={handleSave}
              >
                <Text style={styles.btnText}>Guardar</Text>
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {flex: 1, backgroundColor: '#f5f5f5'},
  card: {
    backgroundColor: 'white',
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 15,
    borderRadius: 10,
    marginBottom: 10,
    alignItems: 'center',
    elevation: 2,
  },
  cardInfo: {flexDirection: 'row', alignItems: 'center', flex: 1},
  orderBadge: {
    backgroundColor: '#eee', 
    padding: 5, 
    borderRadius: 5, 
    marginRight: 10, 
    fontWeight: 'bold'
  },
  cardTitle: {fontSize: 16, fontWeight: 'bold'},
  cardSub: {fontSize: 12, color: 'gray'},
  actions: {flexDirection: 'row'},
  editBtn: {backgroundColor: '#FFA500', padding: 8, borderRadius: 5, marginRight: 5},
  deleteBtn: {backgroundColor: '#FF4444', padding: 8, borderRadius: 5},
  
  fab: {
    position: 'absolute',
    bottom: 20,
    right: 20,
    backgroundColor: '#007AFF',
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 5,
  },
  // Estilos Modal
  modalContainer: {
    flex: 1, 
    justifyContent: 'center', 
    backgroundColor: 'rgba(0,0,0,0.5)', 
    padding: 20
  },
  modalContent: {
    backgroundColor: 'white', 
    padding: 20, 
    borderRadius: 15,
    elevation: 10
  },
  modalTitle: {fontSize: 20, fontWeight: 'bold', marginBottom: 15, textAlign: 'center'},
  input: {
    borderWidth: 1, 
    borderColor: '#ddd', 
    padding: 12, 
    marginBottom: 10, 
    borderRadius: 8, 
    backgroundColor: '#fafafa'
  },
  row: {flexDirection: 'row'},
  modalButtons: {flexDirection: 'row', marginTop: 10},
  btn: {flex: 1, padding: 12, borderRadius: 8, alignItems: 'center'},
  btnCancel: {backgroundColor: '#ccc', marginRight: 5},
  btnSave: {backgroundColor: '#007AFF', marginLeft: 5},
  btnText: {color: 'white', fontWeight: 'bold'},
});