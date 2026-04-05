import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
  Image,
} from 'react-native';
import { Camera } from 'expo-camera';
import * as ImagePicker from 'expo-image-picker';
import { useAccessibility } from '../context/AccessibilityContext';
import { authAPI } from '../services/api';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function FaceLoginScreen({ navigation }) {
  const { theme, fontSize, titleSize, speak } = useAccessibility();
  const [hasPermission, setHasPermission] = useState(null);
  const [capturedImage, setCapturedImage] = useState(null);
  const [loading, setLoading] = useState(false);
  const cameraRef = useRef(null);

  React.useEffect(() => {
    (async () => {
      const { status } = await Camera.requestCameraPermissionsAsync();
      setHasPermission(status === 'granted');
    })();
  }, []);

  const takePicture = async () => {
    if (cameraRef.current) {
      const photo = await cameraRef.current.takePictureAsync({ base64: true });
      setCapturedImage(photo.uri);
      await verifyFace(photo.base64);
    }
  };

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      base64: true,
    });
    if (!result.canceled) {
      setCapturedImage(result.assets[0].uri);
      await verifyFace(result.assets[0].base64);
    }
  };

  const verifyFace = async (base64Image) => {
    setLoading(true);
    try {
      const response = await authAPI.faceLogin({ image: base64Image });
      await AsyncStorage.setItem('token', response.data.token);
      await AsyncStorage.setItem('user', JSON.stringify(response.data.user));
      navigation.replace('Main');
    } catch (error) {
      Alert.alert('Face Login Failed', error.response?.data?.message || 'Face not recognized');
      setCapturedImage(null);
    } finally {
      setLoading(false);
    }
  };

  if (hasPermission === null) return <View />;
  if (hasPermission === false) return <Text>No access to camera</Text>;

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <Text style={[styles.title, { color: theme.text, fontSize: titleSize }]}>
        Face Recognition Login
      </Text>

      {!capturedImage ? (
        <View style={styles.cameraContainer}>
          <Camera
            ref={cameraRef}
            style={styles.camera}
            type={Camera.Constants.Type.front}
          />
          <View style={styles.buttonRow}>
            <TouchableOpacity
              style={[styles.cameraButton, { backgroundColor: theme.secondary }]}
              onPress={takePicture}
              accessibilityLabel="Take photo for face login"
            >
              <Text style={[styles.buttonText, { fontSize }]}>Take Photo</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.cameraButton, { backgroundColor: theme.secondary }]}
              onPress={pickImage}
              accessibilityLabel="Choose from gallery"
            >
              <Text style={[styles.buttonText, { fontSize }]}>Choose Photo</Text>
            </TouchableOpacity>
          </View>
        </View>
      ) : (
        <View style={styles.previewContainer}>
          <Image source={{ uri: capturedImage }} style={styles.preview} />
          <Text style={[styles.loadingText, { color: theme.text, fontSize }]}>
            {loading ? 'Verifying face...' : 'Photo captured'}
          </Text>
          {!loading && (
            <TouchableOpacity
              style={[styles.retryButton, { backgroundColor: theme.secondary }]}
              onPress={() => setCapturedImage(null)}
            >
              <Text style={[styles.buttonText, { fontSize }]}>Retry</Text>
            </TouchableOpacity>
          )}
        </View>
      )}

      <TouchableOpacity
        style={[styles.backButton, { borderColor: theme.secondary }]}
        onPress={() => navigation.goBack()}
      >
        <Text style={[styles.backText, { color: theme.secondary, fontSize }]}>Back to Login</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20 },
  title: { textAlign: 'center', fontWeight: 'bold', marginBottom: 20 },
  cameraContainer: { flex: 1, borderRadius: 20, overflow: 'hidden' },
  camera: { flex: 1 },
  buttonRow: { flexDirection: 'row', justifyContent: 'space-around', padding: 20 },
  cameraButton: { padding: 15, borderRadius: 12, minWidth: 120, alignItems: 'center' },
  buttonText: { fontWeight: 'bold', color: '#0A1929' },
  previewContainer: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  preview: { width: 300, height: 300, borderRadius: 150, marginBottom: 20 },
  loadingText: { marginTop: 20 },
  retryButton: { padding: 15, borderRadius: 12, marginTop: 20 },
  backButton: {
    padding: 15,
    borderRadius: 12,
    borderWidth: 2,
    alignItems: 'center',
    marginTop: 20,
  },
  backText: { fontWeight: 'bold' },
});