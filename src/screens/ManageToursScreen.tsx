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
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import {supabase} from '../services/supabase';
import {Ionicons} from '@expo/vector-icons';

type Tour = {
  id: string;
  title: string;
  city: string;
  language: string;
  price: number;
  cover_image?: string;
  description?: string;
};

export default function ManageToursScreen() {
  const [tours, setTours] = useState<Tour[]>([]);
  const [loading, setLoading] = useState(true);
  
  const [modalVisible, setModalVisible] = useState(false);
  const [editingTour, setEditingTour] = useState<Tour | null>(null);

  // Campos del Formulario
  const [title, setTitle] = useState('');
  const [city, setCity] = useState('');
  const [language, setLanguage] = useState('');
  const [price, setPrice] = useState('');
  const [image, setImage] = useState('');
  const [desc, setDesc] = useState('');

  useEffect(() => {
    fetchTours();
  }, []);

  // --- READ ---
  const fetchTours = async () => {
    setLoading(true);
    const {data, error} = await supabase.from('tours').select('*').order('created_at', {ascending: false});
    if (error) Alert.alert('Error', error.message);
    else setTours(data || []);
    setLoading(false);
  };

  // --- DELETE ---
  const handleDelete = (id: string) => {
    Alert.alert('Borrar Tour', '¿Seguro? Esto borrará también sus paradas.', [
      {text: 'Cancelar', style: 'cancel'},
      {
        text: 'Borrar',
        style: 'destructive',
        onPress: async () => {
          const {error} = await supabase.from('tours').delete().eq('id', id);
          if (error) Alert.alert('Error', error.message);
          else fetchTours();
        },
      },
    ]);
  };

  // Preparar para CREAR
  const openCreateModal = () => {
    setEditingTour(null);
    setTitle('');
    setCity('');
    setLanguage('Español');
    setPrice('');
    setImage('');
    setDesc('');
    setModalVisible(true);
  };

  // Preparar para EDITAR
  const openEditModal = (tour: Tour) => {
    setEditingTour(tour);
    setTitle(tour.title);
    setCity(tour.city);
    setLanguage(tour.language);
    setPrice(tour.price.toString());
    setImage(tour.cover_image || '');
    setDesc(tour.description || '');
    setModalVisible(true);
  };

  // --- SAVE (Create / Update) ---
  const handleSave = async () => {
    if (!title || !city || !price) {
      Alert.alert('Error', 'Título, Ciudad y Precio son obligatorios');
      return;
    }

    //  OBTENER EL USUARIO ACTUAL
    const { data: { user } } = await supabase.auth.getUser(); // <--- NUEVO

    if (!user) {
      Alert.alert("Error", "Debes estar logueado para crear tours");
      return;
    }

    const payload = {
      title,
      city,
      language,
      price: parseFloat(price),
      cover_image: image,
      description: desc,
      //  AÑADIR EL ID DEL CREADOR
      created_by: user.id, 
    };

    try {
      if (editingTour) {
        // UPDATE (Al editar no suele hacer falta cambiar el created_by, pero no estorba)
        const {error} = await supabase
          .from('tours')
          .update(payload)
          .eq('id', editingTour.id);
        
        if (error) throw error;
      } else {
        // INSERT
        const {error} = await supabase
          .from('tours')
          .insert([payload]);
        
        if (error) throw error;
      }
      setModalVisible(false);
      fetchTours();
    } catch (err: any) {
      Alert.alert('Error', err.message);
    }
  };

  const renderItem = ({item}: {item: Tour}) => (
    <View style={styles.card}>
      <Image 
        source={{uri: item.cover_image || 'https://via.placeholder.com/100'}} 
        style={styles.cardImage} 
      />
      <View style={styles.cardContent}>
        <Text style={styles.cardTitle}>{item.title}</Text>
        <Text style={styles.cardSub}>{item.city} - {item.price}€</Text>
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
          data={tours}
          keyExtractor={item => item.id}
          renderItem={renderItem}
          contentContainerStyle={{padding: 20}}
        />
      )}

      {/* Botón Flotante (+ Add) */}
      <TouchableOpacity style={styles.fab} onPress={openCreateModal}>
        <Ionicons name="add" size={30} color="white" />
      </TouchableOpacity>

      {/* MODAL */}
      <Modal visible={modalVisible} animationType="slide" transparent={true}>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <ScrollView showsVerticalScrollIndicator={false}>
              <Text style={styles.modalHeader}>{editingTour ? 'Editar Tour' : 'Nuevo Tour'}</Text>
              
              <Text style={styles.label}>Título:</Text>
              <TextInput style={styles.input} value={title} onChangeText={setTitle} placeholder="Ej: Tour Nocturno" />

              <View style={styles.row}>
                <View style={{flex: 1, marginRight: 5}}>
                   <Text style={styles.label}>Ciudad:</Text>
                   <TextInput style={styles.input} value={city} onChangeText={setCity} placeholder="Sevilla" />
                </View>
                <View style={{flex: 1, marginLeft: 5}}>
                   <Text style={styles.label}>Idioma:</Text>
                   <TextInput style={styles.input} value={language} onChangeText={setLanguage} placeholder="Español" />
                </View>
              </View>

              <Text style={styles.label}>Precio (€):</Text>
              <TextInput style={styles.input} value={price} onChangeText={setPrice} keyboardType="numeric" placeholder="0" />

              <Text style={styles.label}>URL Imagen:</Text>
              <TextInput style={styles.input} value={image} onChangeText={setImage} placeholder="https://..." />

              <Text style={styles.label}>Descripción:</Text>
              <TextInput 
                style={[styles.input, {height: 60}]} 
                value={desc} 
                onChangeText={setDesc} 
                multiline 
                placeholder="Detalles del tour..." 
              />

              <View style={styles.modalButtons}>
                <TouchableOpacity style={[styles.btn, styles.btnCancel]} onPress={() => setModalVisible(false)}>
                  <Text style={styles.btnText}>Cancelar</Text>
                </TouchableOpacity>
                <TouchableOpacity style={[styles.btn, styles.btnSave]} onPress={handleSave}>
                  <Text style={styles.btnText}>Guardar</Text>
                </TouchableOpacity>
              </View>
            </ScrollView>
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
    borderRadius: 10,
    marginBottom: 10,
    overflow: 'hidden',
    elevation: 2,
    alignItems: 'center',
    padding: 10,
  },
  cardImage: {width: 60, height: 60, borderRadius: 30, marginRight: 10},
  cardContent: {flex: 1},
  cardTitle: {fontSize: 16, fontWeight: 'bold'},
  cardSub: {color: 'gray'},
  actions: {flexDirection: 'row'},
  editBtn: {backgroundColor: '#FFA500', padding: 8, borderRadius: 5, marginRight: 5},
  deleteBtn: {backgroundColor: '#FF4444', padding: 8, borderRadius: 5},
  fab: {
    position: 'absolute', bottom: 20, right: 20,
    backgroundColor: '#007AFF', width: 56, height: 56, borderRadius: 28,
    justifyContent: 'center', alignItems: 'center', elevation: 5,
  },
  modalContainer: {flex: 1, justifyContent: 'center', backgroundColor: 'rgba(0,0,0,0.5)', padding: 20},
  modalContent: {backgroundColor: 'white', padding: 20, borderRadius: 15, maxHeight: '80%'},
  modalHeader: {fontSize: 20, fontWeight: 'bold', marginBottom: 15, textAlign: 'center'},
  label: {fontWeight: 'bold', marginBottom: 5, color: '#333'},
  input: {borderWidth: 1, borderColor: '#ddd', padding: 10, marginBottom: 15, borderRadius: 8, backgroundColor: '#fafafa'},
  row: {flexDirection: 'row'},
  modalButtons: {flexDirection: 'row', marginTop: 10},
  btn: {flex: 1, padding: 12, borderRadius: 8, alignItems: 'center'},
  btnCancel: {backgroundColor: '#ccc', marginRight: 5},
  btnSave: {backgroundColor: '#007AFF', marginLeft: 5},
  btnText: {color: 'white', fontWeight: 'bold'},
});