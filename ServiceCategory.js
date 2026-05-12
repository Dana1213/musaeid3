//request submitted
import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export default function RequestSubmitted({ route, navigation }) {
  const requestId = route.params?.requestId;

  return (
    <View style={styles.container}>
      <View style={styles.card}>
        <TouchableOpacity style={styles.close} onPress={() => navigation.navigate('MainTabs', { screen: 'Home' })}>
          <Ionicons name="close" size={24} color="#9AA6B8" />
        </TouchableOpacity>

        <View style={styles.checkCircle}>
          <Ionicons name="checkmark" size={54} color="#FFFFFF" />
        </View>

        <Text style={styles.title}>Request submitted</Text>

        <Text style={styles.text}>
          Your request #{requestId || 'MS-4829'} is pending technician acceptance.
        </Text>

        <View style={styles.statusBox}>
          <Text style={styles.statusActive}>CREATED</Text>
          <Text style={styles.status}>ASSIGNED</Text>
          <Text style={styles.status}>DONE</Text>
        </View>

        <TouchableOpacity style={styles.mainButton} onPress={() => navigation.navigate('RequestTracking', { requestId })}>
          <Text style={styles.mainButtonText}>Track request</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.secondButton} onPress={() => navigation.navigate('MainTabs', { screen: 'Home' })}>
          <Text style={styles.secondButtonText}>Back to Home</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F6F6F8', alignItems: 'center', justifyContent: 'center', padding: 24 },
  card: { width: '100%', backgroundColor: '#FFFFFF', borderRadius: 28, padding: 24, alignItems: 'center' },
  close: { alignSelf: 'flex-end' },
  checkCircle: { width: 86, height: 86, borderRadius: 43, backgroundColor: '#22C55E', alignItems: 'center', justifyContent: 'center', marginTop: 12 },
  title: { fontSize: 25, fontWeight: 'bold', color: '#18213A', marginTop: 28 },
  text: { color: '#5F687A', fontSize: 16, textAlign: 'center', lineHeight: 24, marginTop: 12 },
  statusBox: { width: '100%', backgroundColor: '#FAFBFD', borderRadius: 18, padding: 22, flexDirection: 'row', justifyContent: 'space-around', marginTop: 28 },
  statusActive: { color: '#22C55E', fontWeight: 'bold', fontSize: 11 },
  status: { color: '#C4CBD8', fontWeight: 'bold', fontSize: 11 },
  mainButton: { width: '100%', height: 56, borderRadius: 18, backgroundColor: '#292381', alignItems: 'center', justifyContent: 'center', marginTop: 28 },
  mainButtonText: { color: '#FFFFFF', fontSize: 16, fontWeight: 'bold' },
  secondButton: { width: '100%', height: 56, borderRadius: 18, backgroundColor: '#F1F3F8', alignItems: 'center', justifyContent: 'center', marginTop: 12 },
  secondButtonText: { color: '#18213A', fontSize: 16, fontWeight: 'bold' },
});