import React from 'react';
import { View, Text, Switch, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';
import { useAccessibility } from '../context/AccessibilityContext';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function SettingsScreen({ navigation }) {
  const {
    soundEnabled,
    setSoundEnabled,
    highContrast,
    setHighContrast,
    largeText,
    setLargeText,
    bigCursor,
    setBigCursor,
    theme,
    fontSize,
    headingSize,
    speak,
  } = useAccessibility();

  const handleLogout = async () => {
    await AsyncStorage.removeItem('token');
    await AsyncStorage.removeItem('user');
    navigation.replace('Login');
    speak('You have been logged out');
  };

  return (
    <ScrollView style={[styles.container, { backgroundColor: theme.background }]} contentContainerStyle={styles.content}>
      <Text style={[styles.sectionTitle, { color: theme.text, fontSize: headingSize }]}>
        Accessibility Settings
      </Text>

      <View style={[styles.settingItem, { backgroundColor: theme.surface }]}>
        <View>
          <Text style={[styles.settingLabel, { color: theme.text, fontSize }]}>Sound Button</Text>
          <Text style={[styles.settingDesc, { color: theme.textSecondary, fontSize: fontSize - 2 }]}>
            Read aloud when touching elements
          </Text>
        </View>
        <Switch value={soundEnabled} onValueChange={setSoundEnabled} trackColor={{ false: '#767577', true: theme.secondary }} />
      </View>

      <View style={[styles.settingItem, { backgroundColor: theme.surface }]}>
        <View>
          <Text style={[styles.settingLabel, { color: theme.text, fontSize }]}>High Contrast Mode</Text>
          <Text style={[styles.settingDesc, { color: theme.textSecondary, fontSize: fontSize - 2 }]}>
            Dark blue and white theme for better visibility
          </Text>
        </View>
        <Switch value={highContrast} onValueChange={setHighContrast} />
      </View>

      <View style={[styles.settingItem, { backgroundColor: theme.surface }]}>
        <View>
          <Text style={[styles.settingLabel, { color: theme.text, fontSize }]}>Large Text</Text>
          <Text style={[styles.settingDesc, { color: theme.textSecondary, fontSize: fontSize - 2 }]}>
            Increase font size for better readability
          </Text>
        </View>
        <Switch value={largeText} onValueChange={setLargeText} />
      </View>

      <View style={[styles.settingItem, { backgroundColor: theme.surface }]}>
        <View>
          <Text style={[styles.settingLabel, { color: theme.text, fontSize }]}>Big Cursor (Web)</Text>
          <Text style={[styles.settingDesc, { color: theme.textSecondary, fontSize: fontSize - 2 }]}>
            Show large cursor for easier tracking
          </Text>
        </View>
        <Switch value={bigCursor} onValueChange={setBigCursor} />
      </View>

      <TouchableOpacity style={[styles.logoutButton, { backgroundColor: theme.accent }]} onPress={handleLogout}>
        <Text style={[styles.logoutText, { color: '#FFFFFF', fontSize: fontSize + 2 }]}>Logout</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 20 },
  sectionTitle: { fontWeight: 'bold', marginBottom: 20 },
  settingItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
  },
  settingLabel: { fontWeight: '600', marginBottom: 4 },
  settingDesc: { marginTop: 2 },
  logoutButton: { marginTop: 30, padding: 15, borderRadius: 12, alignItems: 'center' },
  logoutText: { fontWeight: 'bold' },
});