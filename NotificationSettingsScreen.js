import React, { useState } from 'react';
import {
  View,
  Text,
  Switch,
  TextInput,
  StyleSheet,
  SafeAreaView,
  ScrollView,
} from 'react-native';

// --- Mock Data ---
const MOCK_CREATORS = [
  { id: 'creator1', name: 'Marques Brownlee' },
  { id: 'creator2', name: 'Lex Fridman' },
  { id: 'creator3', name: 'Peter McKinnon' },
  { id: 'creator4', name: 'Cleo Abram' },
];

// --- Helper Components ---

const SettingRow = ({ label, children }) => (
  <View style={styles.settingRow}>
    <Text style={styles.settingLabel}>{label}</Text>
    {children}
  </View>
);

// --- Main Component ---

const NotificationSettingsScreen = () => {
  const [isDailyDigestEnabled, setIsDailyDigestEnabled] = useState(true);
  const [deliveryTime, setDeliveryTime] = useState('09:00 AM');
  
  // Initialize creator-specific settings; default all to true for this example
  const [creatorAlerts, setCreatorAlerts] = useState(
    MOCK_CREATORS.reduce((acc, creator) => {
      acc[creator.id] = true;
      return acc;
    }, {})
  );

  const toggleCreatorAlert = (creatorId) => {
    setCreatorAlerts(prev => ({ ...prev, [creatorId]: !prev[creatorId] }));
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollViewContent}>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>General Notifications</Text>
          <SettingRow label="Daily Digest Alert">
            <Switch
              trackColor={{ false: '#767577', true: '#81b0ff' }}
              thumbColor={isDailyDigestEnabled ? '#007bff' : '#f4f3f4'}
              onValueChange={() => setIsDailyDigestEnabled(previousState => !previousState)}
              value={isDailyDigestEnabled}
            />
          </SettingRow>

          <SettingRow label="Delivery Time">
            <TextInput
              style={styles.textInput}
              onChangeText={setDeliveryTime}
              value={deliveryTime}
              placeholder="e.g., 09:00 AM"
              editable={isDailyDigestEnabled} // Only editable if main switch is on
            />
          </SettingRow>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Creator-Specific Alerts</Text>
          {MOCK_CREATORS.map(creator => (
            <SettingRow key={creator.id} label={creator.name}>
              <Switch
                trackColor={{ false: '#767577', true: '#81b0ff' }}
                thumbColor={creatorAlerts[creator.id] ? '#007bff' : '#f4f3f4'}
                onValueChange={() => toggleCreatorAlert(creator.id)}
                value={creatorAlerts[creator.id]}
              />
            </SettingRow>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

// --- Styles ---

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f0f2f5', // A slightly cooler, modern gray
  },
  scrollViewContent: {
    paddingVertical: 20,
  },
  section: {
    backgroundColor: '#ffffff',
    borderRadius: 10,
    marginHorizontal: 15,
    marginBottom: 20,
    paddingHorizontal: 15,
    paddingVertical: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1c1c1e',
    marginBottom: 15,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#eef0f3',
  },
  settingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#f5f5f5',
  },
  // Remove bottom border for the last item in a section
  section.last-child .settingRow: {
      borderBottomWidth: 0,
  },
  settingLabel: {
    fontSize: 16,
    color: '#333',
  },
  textInput: {
    fontSize: 16,
    color: '#007bff',
    fontWeight: '500',
    padding: 8,
    textAlign: 'right',
  },
});

export default NotificationSettingsScreen;
