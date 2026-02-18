import * as React from 'react';
import {NavigationContainer} from '@react-navigation/native';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import { View, StyleSheet } from 'react-native';

import Register from './src/screens/register';
import ToursScreen from './src/screens/tourScreen';
//import TourMapScreen from './src/screens/tourMapScreen';
import TourMapScreen from './src/screens/textToSpech';
import ChatAssistant from './src/components/ChatAssistant';
import ManageStopsScreen from './src/screens/ManageStopsScreen';
import ManageToursScreen from './src/screens/ManageToursScreen';

// Tipado centralizado de la navegación
export type RootStackParamList = {
  Register: undefined;
  Tours: undefined;
  MapaDetallado: {id: string; tourTitle: string};
  ManageStops: {tourId: string; tourTitle: string};
  ManageTours: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function App() {
  return (
    <View style={styles.appContainer}>
      <NavigationContainer>
        <Stack.Navigator initialRouteName="Register">
          <Stack.Screen
            name="Register"
            component={Register}
            options={{title: 'Acceso'}}
          />
          <Stack.Screen
            name="Tours"
            component={ToursScreen}
            options={{title: '    Tours Disponibles'}}
          />
          <Stack.Screen
            name="MapaDetallado"
            component={TourMapScreen}
            options={{title: 'Mapa de la Ruta'}}
          />
          <Stack.Screen 
            name="ManageStops" 
            component={ManageStopsScreen} 
            options={{title: 'Gestión de Paradas'}}
          />
          <Stack.Screen 
            name="ManageTours" 
            component={ManageToursScreen} 
            options={{title: 'Administrar Tours'}} 
          />
        </Stack.Navigator>
      </NavigationContainer>
    

      <ChatAssistant />

    </View>
  );
}

const styles = StyleSheet.create({
  appContainer: {
    flex: 1, 
    backgroundColor: 'black' // O el color que prefieras de fondo base
  }
});