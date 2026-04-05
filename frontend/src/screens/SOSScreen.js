import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
  Vibration,
} from 'react-native';
import { Audio } from 'expo-av';
import * as Location from 'expo-location';
import { useAccessibility } from '../context/AccessibilityContext';
import { sosAPI } from '../services/api';
import { Ionicons } from '@expo/vector-icons';

export default function SOSScreen() {
  const { theme, fontSize, titleSize, speak } = useAccessibility();
  const [sending, setSending] = useState(false);
  const [sound, setSound] = useState(null);

  const playAlarm = async () => {
    try {
      /* 
      // TODO: Add alarm.mp3 to your assets folder and uncomment this
      const { sound } = await Audio.Sound.createAsync(
        require('../../assets/alarm.mp3') 
      );
      setSound(sound);
      await sound.playAsync();
      await sound.setIsLoopingAsync(true);
      */
      console.log('SOS Alarm triggered (sound file missing)');
    } catch (error) {
      console.log('Error playing alarm:', error);
    }
  };

  const stopAlarm = () => {
    if (sound) {
      sound.stopAsync();
      sound.unloadAsync();
      setSound(null);
    }
  };

  const triggerSOS = async () => {
    setSending(true);
    Vibration.vibrate([500, 500, 500]);
    await playAlarm();

    let location = null;
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status === 'granted') {
        const loc = await Location.getCurrentPositionAsync({});
        location = { lat: loc.coords.latitude, lng: loc.coords.longitude };
      }
    } catch (error) {
      console.log('Location error:', error);
    }

    try {
      await sosAPI.trigger(location);
      Alert.alert(
        'SOS Triggered',
        'Emergency alerts have been sent to your caretakers.',
        [{ text: 'OK', onPress: () => stopAlarm() }]
      );
      speak('Emergency alert sent to caretakers');
    } catch (error) {
      Alert.alert('Error', 'Failed to send SOS alert. Please try again.');
      stopAlarm();
    } finally {
      setSending(false);
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <Text style={[styles.title, { color: theme.text, fontSize: titleSize }]}>
        Emergency SOS
      </Text>
      <Text style={[styles.subtitle, { color: theme.textSecondary, fontSize }]}>
        Press and hold the button below to send an emergency alert to your caretakers
      </Text>

      <TouchableOpacity
        style={[styles.sosButton, { backgroundColor: theme.accent }]}
        onPressIn={triggerSOS}
        onPressOut={stopAlarm}
        delayLongPress={500}
        activeOpacity={0.8}
        accessibilityLabel="Emergency SOS button - press and hold"
      >
        <Ionicons name="alert-circle" size={80} color="#FFFFFF" />
        <Text style={[styles.sosText, { fontSize: fontSize + 10 }]}>SOS</Text>
      </TouchableOpacity>

      <Text style={[styles.info, { color: theme.textSecondary, fontSize: fontSize - 2 }]}>
        • Alarm will sound immediately
        • SMS alerts sent to caretakers
        • Your location will be shared (if enabled)
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 20 },
  title: { fontWeight: 'bold', marginBottom: 10, textAlign: 'center' },
  subtitle: { textAlign: 'center', marginBottom: 40 },
  sosButton: {
    width: 200,
    height: 200,
    borderRadius: 100,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 40,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
    elevation: 8,
  },
  sosText: { color: '#FFFFFF', fontWeight: 'bold', marginTop: 10 },
  info: { textAlign: 'center', marginTop: 20 },
});