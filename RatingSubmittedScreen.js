import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  SafeAreaView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { supabase } from '../lib/supabase';
import { getCurrentAppUser } from '../utils/api';
import { setCurrentUser } from '../utils/session';

const COLORS = {
  primary: '#262078',
  background: '#F7F7FA',
  white: '#FFFFFF',
  text: '#070A1C',
  gray: '#7A849B',
  border: '#E3E6EE',
};

export default function PersonalInformationScreen({ navigation }) {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [location, setLocation] = useState('');

  useEffect(() => {
    loadUserInfo();
  }, []);

  const loadUserInfo = async () => {
    try {
      const user = await getCurrentAppUser();
      setFullName(user?.full_name || '');
      setEmail(user?.email || '');
      setPhoneNumber(user?.phone_number || '');
      setLocation(user?.location || '');
    } catch (err) {
      Alert.alert('Error', err.message);
    } finally {
      setLoading(false);
    }
  };

  const saveChanges = async () => {
    if (!fullName.trim()) {
      Alert.alert('Missing name', 'Please enter your full name.');
      return;
    }

    if (!phoneNumber.trim()) {
      Alert.alert('Missing phone', 'Please enter your phone number.');
      return;
    }

    try {
      setSaving(true);
      const user = await getCurrentAppUser();

      const { data, error } = await supabase
        .from('users')
        .update({
          full_name: fullName.trim(),
          phone_number: phoneNumber.trim(),
          location: location.trim(),
        })
        .eq('user_id', user.user_id)
        .select('*')
        .single();

      if (error) {
        Alert.alert('Error', error.message);
        return;
      }
      if (data) setCurrentUser(data);

      Alert.alert('Saved', 'Your information has been updated successfully.');
      navigation.goBack();
    } catch (err) {
      Alert.alert('Error', err.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={28} color={COLORS.primary} />
        </TouchableOpacity>

        <Text style={styles.headerTitle}>Personal Information</Text>
        <View style={styles.headerRight} />
      </View>

      <View style={styles.content}>
        <Text style={styles.label}>Full Name</Text>
        <View style={styles.inputBox}>
          <Ionicons name="person" size={20} color="#9AA7BA" />
          <TextInput
            style={styles.input}
            value={fullName}
            onChangeText={setFullName}
            placeholder="Full Name"
          />
        </View>

        <Text style={styles.label}>Email Address</Text>
        <View style={[styles.inputBox, styles.disabledBox]}>
          <Ionicons name="mail" size={20} color="#9AA7BA" />
          <TextInput
            style={styles.input}
            value={email}
            editable={false}
          />
        </View>

        <Text style={styles.note}>
          Email is linked to login, so it is shown only and not edited here.
        </Text>

        <Text style={styles.label}>Phone Number</Text>
        <View style={styles.inputBox}>
          <Ionicons name="call" size={20} color="#9AA7BA" />
          <TextInput
            style={styles.input}
            value={phoneNumber}
            onChangeText={setPhoneNumber}
            placeholder="Phone Number"
            keyboardType="phone-pad"
          />
        </View>

        <Text style={styles.label}>Location</Text>
        <View style={styles.inputBox}>
          <Ionicons name="location" size={20} color="#9AA7BA" />
          <TextInput
            style={styles.input}
            value={location}
            onChangeText={setLocation}
            placeholder="Location"
          />
        </View>

        <TouchableOpacity style={styles.saveButton} onPress={saveChanges} disabled={saving}>
          {saving ? (
            <ActivityIndicator color={COLORS.white} />
          ) : (
            <Text style={styles.saveText}>Save changes</Text>
          )}
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  loading: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.background,
  },
  header: {
    height: 72,
    paddingHorizontal: 18,
    backgroundColor: COLORS.background,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  backButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    flex: 1,
    textAlign: 'center',
    fontSize: 20,
    fontWeight: '800',
    color: COLORS.text,
  },
  headerRight: { width: 48, height: 48 },
  content: {
    padding: 24,
  },
  label: {
    fontSize: 15,
    fontWeight: '700',
    color: '#64748B',
    marginBottom: 10,
    marginTop: 18,
  },
  inputBox: {
    height: 58,
    borderRadius: 28,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 18,
  },
  disabledBox: {
    backgroundColor: '#F0F1F5',
  },
  input: {
    flex: 1,
    fontSize: 16,
    color: COLORS.text,
    marginLeft: 12,
  },
  note: {
    fontSize: 12,
    color: COLORS.gray,
    marginTop: 8,
    marginLeft: 8,
  },
  saveButton: {
    height: 58,
    borderRadius: 28,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 45,
  },
  saveText: {
    color: COLORS.white,
    fontSize: 17,
    fontWeight: '800',
  },
});