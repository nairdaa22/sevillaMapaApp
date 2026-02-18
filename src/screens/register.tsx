import React, {useState} from 'react';
import {
  View,
  TextInput,
  Button,
  Text,
  Alert,
  StyleSheet,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Image,
} from 'react-native';
import {supabase} from '../services/supabase';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {RootStackParamList} from '../../App';

type RegisterProps = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'Register'>;
};

export default function Register({navigation}: RegisterProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false); // Estado para controlar la carga

  const handleRegister = async () => {
    if (!email || !password) {
      Alert.alert('Error', 'Completa email y password');
      return;
    }

    setLoading(true);
    try {
      const {data: authData, error: authError} = await supabase.auth.signUp({
        email: email.trim(),
        password,
      });

      if (authError) throw authError;

      // VERIFICACIÓN IMPORTANTE:
      if (authData.user && !authData.session) {
        Alert.alert(
          'Revisa tu correo',
          'Se ha enviado un enlace de confirmación a tu email. Por favor verifícalo antes de entrar.'
        );
        setLoading(false);
        return; 
      }

      if (authData.user) {
        // Crear el perfil
        const {error: profileError} = await supabase.from('profiles').insert([
          {
            id: authData.user.id,
            username: email.trim(),
          },
        ]);

        if (profileError) {
            // Opcional: Si falla el perfil, quizás no quieras bloquear el login, 
            // pero sí avisar o loguear el error.
            console.error('Error creando perfil:', profileError);
        }

        Alert.alert('Éxito', 'Bienvenido a la aplicación');
        navigation.replace('Tours');
      }
    } catch (err: any) {
      Alert.alert('Error en registro', err.message || 'Ocurrió un error inesperado');
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async () => {
    setLoading(true);
    try {
      const {error} = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (error) throw error;
      navigation.replace('Tours');
    } catch (err: any) {
      Alert.alert('Error en login', err.message || 'Credenciales incorrectas');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContainer}>

        <Image 
      source={{ uri: 'https://graficatessen.es/wp-content/uploads/2017/08/giralda.jpg' }} 
      style={styles.homeImage} 
      resizeMode="cover" // Opciones: 'cover', 'contain', 'stretch'
    />
        <Text style={styles.title}>Bienvenido</Text>
        
        <Text style={styles.label}>Email:</Text>
        <TextInput
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          keyboardType="email-address"
          style={styles.input}
          placeholder="ejemplo@correo.com"
          editable={!loading} // Deshabilita input si carga
        />

        <Text style={styles.label}>Contraseña:</Text>
        <TextInput
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          style={styles.input}
          placeholder="******"
          editable={!loading}
        />

        {loading ? (
          <ActivityIndicator size="large" color="#0000ff" style={styles.loader} />
        ) : (
          <>
            <Button title="Registrar" onPress={handleRegister} disabled={loading} />
            <View style={styles.spacer} />
            <Button
              title="Entrar"
              onPress={handleLogin}
              color="#4CAF50"
              disabled={loading}
            />
          </>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  scrollContainer: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 30,
    textAlign: 'center',
  },
  label: {
    marginBottom: 5,
    fontWeight: '600',
    color: '#333',
  },
  input: {
    borderWidth: 1,
    padding: 12,
    marginBottom: 20,
    borderRadius: 8,
    borderColor: '#ccc',
    backgroundColor: '#f9f9f9',
  },
  spacer: {
    height: 15,
  },
  loader: {
    marginTop: 20,
  },
  homeImage: {
    top: -120,
    width: '50%', 
    height: undefined, 
    aspectRatio: 1, 
    borderRadius: 20,
    marginVertical: -100,
    alignSelf: 'center',
  },
});