import { StatusBar } from "expo-status-bar";
import * as ImagePicker from "expo-image-picker";
import * as Location from "expo-location";
import * as MediaLibrary from "expo-media-library";
import { useMemo, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Button,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View
} from "react-native";
import MapView, { Marker } from "react-native-maps";
import { buildSynopsis, buildVideoSuggestions } from "./src/travelInsights";
import { TravelPin } from "./src/types";

const toTravelPin = (asset: MediaLibrary.Asset): TravelPin | null => {
  if (!asset.location?.latitude || !asset.location?.longitude) {
    return null;
  }

  const createdAt = new Date((asset.creationTime ?? Date.now()) as number);

  return {
    id: asset.id,
    uri: asset.uri,
    latitude: asset.location.latitude,
    longitude: asset.location.longitude,
    createdAt,
    mediaType: asset.mediaType === "video" ? "video" : "photo",
    durationSeconds: asset.duration
  };
};

export default function App() {
  const [pins, setPins] = useState<TravelPin[]>([]);
  const [loading, setLoading] = useState(false);

  const synopsis = useMemo(() => buildSynopsis(pins), [pins]);
  const suggestions = useMemo(() => buildVideoSuggestions(pins), [pins]);

  const requestPermissions = async (): Promise<boolean> => {
    const camera = await ImagePicker.requestCameraPermissionsAsync();
    const media = await MediaLibrary.requestPermissionsAsync();
    const location = await Location.requestForegroundPermissionsAsync();

    const granted =
      camera.granted &&
      media.granted &&
      (location.granted || location.status === "granted");

    if (!granted) {
      Alert.alert(
        "Permissions required",
        "Please grant camera, gallery, and location permissions so Tramory can map your travel diary."
      );
    }

    return granted;
  };

  const importGallery = async () => {
    setLoading(true);
    try {
      const ok = await requestPermissions();
      if (!ok) {
        return;
      }

      const page = await MediaLibrary.getAssetsAsync({
        first: 300,
        mediaType: ["photo", "video"],
        sortBy: [[MediaLibrary.SortBy.creationTime, false]]
      });

      const withMetadata = await Promise.all(
        page.assets.map((asset) => MediaLibrary.getAssetInfoAsync(asset.id))
      );

      const travelPins = withMetadata
        .map((asset) => toTravelPin(asset))
        .filter((asset): asset is TravelPin => Boolean(asset));

      setPins(travelPins);

      if (travelPins.length === 0) {
        Alert.alert(
          "No geotagged media",
          "We imported files, but none had GPS metadata. Capture new memories with location enabled."
        );
      }
    } finally {
      setLoading(false);
    }
  };

  const captureMemory = async () => {
    const ok = await requestPermissions();
    if (!ok) {
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.All,
      quality: 1
    });

    if (result.canceled) {
      return;
    }

    Alert.alert(
      "Memory captured",
      "Your new media is saved. Tap Import Gallery to refresh map pins from metadata."
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="dark" />
      <View style={styles.header}>
        <Text style={styles.title}>Tramory — Map-Based Travel Diary</Text>
        <Text style={styles.subtitle}>
          Pin your geotagged photos & videos, visualize where you roamed, and get auto story ideas.
        </Text>
      </View>

      <MapView
        style={styles.map}
        initialRegion={{
          latitude: pins[0]?.latitude ?? 20,
          longitude: pins[0]?.longitude ?? 0,
          latitudeDelta: 60,
          longitudeDelta: 60
        }}
      >
        {pins.map((pin) => (
          <Marker
            key={pin.id}
            coordinate={{ latitude: pin.latitude, longitude: pin.longitude }}
            title={pin.mediaType === "video" ? "Video memory" : "Photo memory"}
            description={pin.createdAt.toLocaleString()}
          />
        ))}
      </MapView>

      <View style={styles.actions}>
        <Button title="Import Gallery Metadata" onPress={importGallery} />
        <View style={styles.actionSpacer} />
        <Button title="Capture New Memory" onPress={captureMemory} />
      </View>

      {loading ? (
        <ActivityIndicator size="large" style={styles.loader} />
      ) : (
        <ScrollView style={styles.panel} contentContainerStyle={styles.panelContent}>
          <Text style={styles.panelTitle}>Travel Synopsis</Text>
          <Text style={styles.panelText}>Date range: {synopsis.dateRange}</Text>
          <Text style={styles.panelText}>Estimated trips: {synopsis.trips}</Text>
          <Text style={styles.panelText}>Country coverage hint: {synopsis.countriesHint}</Text>
          <Text style={styles.panelText}>City coverage hint: {synopsis.citiesHint}</Text>
          <Text style={styles.panelText}>People moments: {synopsis.companionMoments}</Text>
          <Text style={styles.panelText}>Monument moments: {synopsis.landmarkMoments}</Text>
          <Text style={styles.narrative}>{synopsis.narrative}</Text>

          <Text style={styles.panelTitle}>Video Suggestions</Text>
          {suggestions.map((suggestion) => (
            <Pressable key={suggestion.title} style={styles.suggestionCard}>
              <Text style={styles.suggestionTitle}>{suggestion.title}</Text>
              <Text style={styles.panelText}>{suggestion.reason}</Text>
            </Pressable>
          ))}
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F5F7FB" },
  header: { paddingHorizontal: 16, paddingTop: 8, paddingBottom: 12 },
  title: { fontSize: 20, fontWeight: "700", color: "#1A2A4A" },
  subtitle: { marginTop: 6, color: "#5C6D91", fontSize: 13 },
  map: { height: 280, marginHorizontal: 12, borderRadius: 12 },
  actions: { flexDirection: "row", padding: 12, alignItems: "center" },
  actionSpacer: { width: 12 },
  loader: { marginTop: 16 },
  panel: { flex: 1, marginHorizontal: 12 },
  panelContent: { paddingBottom: 20 },
  panelTitle: { marginTop: 8, marginBottom: 6, fontSize: 16, fontWeight: "700", color: "#1A2A4A" },
  panelText: { color: "#243757", marginBottom: 4 },
  narrative: {
    marginTop: 8,
    marginBottom: 12,
    color: "#23385D",
    fontStyle: "italic"
  },
  suggestionCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 10,
    padding: 12,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: "#E0E6F3"
  },
  suggestionTitle: { fontWeight: "700", marginBottom: 4, color: "#1E2E4F" }
});
