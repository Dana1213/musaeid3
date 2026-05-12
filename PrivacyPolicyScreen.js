import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Alert, StyleSheet, Text, TextInput, TouchableOpacity, View, Platform, Keyboard } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { generateOtp, getOtp } from '../utils/session';

const C = { primary: '#292381', bg: '#F7F7FA', text: '#18213A', gray: '#7A849B', white: '#FFFFFF' };

export default function OTPVerificationScreen({ route, navigation }) {
  const phone = route?.params?.phone || 'your number';
  const [digits, setDigits] = useState(['', '', '', '', '', '']);
  const [seconds, setSeconds] = useState(30);
  const inputs = useRef([]);

  useEffect(() => {
    const otp = generateOtp();
    Alert.alert('Verification code sent', `Demo OTP: ${otp}`);
  }, []);

  useEffect(() => {
    if (seconds <= 0) return;
    const timer = setTimeout(() => setSeconds((s) => s - 1), 1000);
    return () => clearTimeout(timer);
  }, [seconds]);

  const code = useMemo(() => digits.join(''), [digits]);

  const updateDigit = (value, index) => {
    const clean = value.replace(/[^0-9]/g, '').slice(-1);
    const next = [...digits];
    next[index] = clean;
    setDigits(next);
    if (clean && index < 5) inputs.current[index + 1]?.focus();
    if (index === 5 && clean) Keyboard.dismiss();
  };

  const handleVerify = () => {
    if (code.length !== 6) {
      Alert.alert('Missing Code', 'Please enter the 6-digit verification code.');
      return;
    }
    if (code !== getOtp()) {
      Alert.alert('Wrong Code', `For the demo, use the code that was just sent.`);
      return;
    }
    Alert.alert('Verified', 'Your number has been verified successfully.');
    if (route?.params?.mode === 'reset') { navigation.replace('ResetPassword', { phone: route.params.phone }); return; }
      navigation.replace('MainTabs', { screen: 'Home' });
  };

  const resend = () => {
    const otp = generateOtp();
    setDigits(['', '', '', '', '', '']);
    setSeconds(30);
    inputs.current[0]?.focus();
    Alert.alert('Code sent', `Verification code has been sent again. Demo OTP: ${otp}`);
  };

  return (
    <View style={styles.screen}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.back}>
          <Ionicons name="arrow-back" size={28} color={C.primary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Verify your number</Text>
        <View style={styles.back} />
      </View>

      <View style={styles.content}>
        <Text style={styles.title}>Verify your number</Text>
        <Text style={styles.subtitle}>Enter the code sent to {phone}</Text>

        <View style={styles.otpCard}>
          {digits.map((digit, i) => (
            <TextInput
              key={i}
              ref={(ref) => (inputs.current[i] = ref)}
              value={digit}
              onChangeText={(v) => updateDigit(v, i)}
              keyboardType="number-pad"
              maxLength={1}
              style={styles.otpInput}
              selectTextOnFocus
              onKeyPress={({ nativeEvent }) => {
                if (nativeEvent.key === 'Backspace' && !digits[i] && i > 0) inputs.current[i - 1]?.focus();
              }}
            />
          ))}
        </View>

        <TouchableOpacity onPress={resend} style={styles.resendBtn}>
          <Text style={styles.resendText}>Resend code</Text>
          <Text style={styles.timer}>{seconds > 0 ? `Available in ${seconds}s` : 'Send now'}</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.primaryBtn} onPress={handleVerify}>
          <Text style={styles.primaryText}>Verify</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: C.bg },
  header: {
    paddingTop: Platform.OS === 'ios' ? 56 : 34,
    height: Platform.OS === 'ios' ? 112 : 92,
    paddingHorizontal: 18,
    backgroundColor: C.white,
    borderBottomWidth: 1,
    borderBottomColor: '#EEF0F5',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  back: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  headerTitle: { flex: 1, textAlign: 'center', fontSize: 24, fontWeight: '900', color: C.text },
  content: { paddingHorizontal: 24, paddingTop: 72 },
  title: { fontSize: 34, fontWeight: '900', color: C.text, textAlign: 'center' },
  subtitle: { color: C.gray, fontSize: 18, marginTop: 14, textAlign: 'center' },
  otpCard: {
    marginTop: 36,
    backgroundColor: C.white,
    borderRadius: 28,
    height: 92,
    paddingHorizontal: 24,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  otpInput: {
    width: 42,
    height: 48,
    borderRadius: 14,
    backgroundColor: '#F4F5FA',
    textAlign: 'center',
    fontSize: 22,
    fontWeight: '900',
    color: C.primary,
  },
  resendBtn: { alignItems: 'center', marginTop: 28 },
  resendText: { color: C.primary, fontWeight: '900', fontSize: 20 },
  timer: { color: C.gray, marginTop: 6, fontSize: 13 },
  primaryBtn: {
    marginTop: 38,
    height: 62,
    borderRadius: 20,
    backgroundColor: C.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryText: { color: C.white, fontSize: 20, fontWeight: '900' },
});
