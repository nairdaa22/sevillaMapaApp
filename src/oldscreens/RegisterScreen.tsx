import React, { useState } from 'react';
import { View, TextInput, Button, Text, Alert } from 'react-native';
import { supabase } from '../services/supabase';

export default function RegisterScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleRegister = async () => {
    if (!email || !password) {
      Alert.alert('Error', 'Completa email y password');
      return;
    }

    try {
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email,
        password,
      });

      if (authError) {
        Alert.alert('Error en registro', authError.message);
        return;
      }

      const { error: profileError } = await supabase
        .from('profiles')
        .insert([
          {
            auth_id: authData.user?.id,
            username: email.split('@')[0],
          },
        ]);

      if (profileError) {
        Alert.alert('Error creando perfil', profileError.message);
      } else {
        Alert.alert('Registro exitoso', 'Usuario y perfil creados correctamente');
        setEmail('');
        setPassword('');
      }
    } catch (err) {
      console.error(err);
      Alert.alert('Error inesperado', 'Revisa la consola');
    }
  };

  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert('Error', 'Completa email y password');
      return;
    }

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        Alert.alert('Error en login', error.message);
      } else {
        Alert.alert('Login exitoso', '¡Has iniciado sesión correctamente!');
        console.log('Login:', data);
      }
    } catch (err) {
      console.error(err);
      Alert.alert('Error inesperado', 'Revisa la consola');
    }
  };

  return (
    <View style={{ flex: 1, justifyContent: 'center', padding: 20 }}>
      <Text>Email:</Text>
      <TextInput
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
        keyboardType="email-address"
        placeholder="usuario@ejemplo.com"
        style={{
          borderWidth: 1,
          padding: 10,
          marginBottom: 10,
          borderRadius: 5,
        }}
      />
      <Text>Password:</Text>
      <TextInput
        value={password}
        onChangeText={setPassword}
        secureTextEntry
        placeholder="Contraseña"
        style={{
          borderWidth: 1,
          padding: 10,
          marginBottom: 20,
          borderRadius: 5,
        }}
      />
      <Button title="Registrar" onPress={handleRegister} />
      <View style={{ height: 10 }} />
      <Button title="Login" onPress={handleLogin} />
    </View>
  );
}
