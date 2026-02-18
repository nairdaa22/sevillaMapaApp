import { StyleSheet, View } from "react-native";
import MapView from "react-native-maps";

const initialRegion = {
  latitude: 37.38283,
  longitude: -5.97317,
  longitudeDelta: 0.02,
  latitudeDelta: 0.02,
}

export default function MapScreen() {
  return (
    <View style={styles.container}>
      <MapView style={styles.map} 
      initialRegion={initialRegion}
    />

    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  map: {
    flex: 1,
  }
});