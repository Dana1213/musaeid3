import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  ActivityIndicator,
} from 'react-native';
import { supabase } from '../lib/supabase';
import { ensureUserProfile, findUserByEmail } from '../utils/api';
import { setCurrentUser } from '../utils/session';

export default function Login({ navigation }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!email.trim() || !password.trim()) {
      Alert.alert('Missing Data', 'Please enter email and password');
      return;
    }

    try {
      setLoading(true);

      const cleanEmail = email.trim().toLowerCase();
      let userRow = null;

      const { error } = await supabase.auth.signInWithPassword({
        email: cleanEmail,
        password,
      });

      userRow = await findUserByEmail(cleanEmail);

      if (error && !userRow) {
        throw error;
      }

      if (!userRow) {
        userRow = await ensureUserProfile({
          email: cleanEmail,
          password,
          fullName: cleanEmail.split('@')[0],
          phone: `05${Math.floor(10000000 + Math.random() * 89999999)}`,
        });
      }

      if (userRow?.password_hash && userRow.password_hash !== 'supabase_auth' && userRow.password_hash !== password) {
        throw new Error('Incorrect email or password');
      }

      setCurrentUser(userRow);
      navigation.replace('MainTabs', { screen: 'Home' });
    } catch (error) {
      Alert.alert('Login Error', error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: '#F3F4F8' }}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView contentContainerStyle={styles.page} keyboardShouldPersistTaps="handled">
        <View style={styles.card}>
          <View style={styles.logoWrap}>
            <View style={styles.logoCircle}>
              <Ionicons name="shield-checkmark" size={26} color="#FFFFFF" />
            </View>
          </View>

          <Text style={styles.title}>Welcome back</Text>
          <Text style={styles.subtitle}>Login to continue to Musaeid.</Text>

          <Text style={styles.label}>Email</Text>
          <View style={styles.inputWrap}>
            <Ionicons name="mail-outline" size={18} color="#9AA0A6" style={styles.leftIcon} />
            <TextInput
              value={email}
              onChangeText={setEmail}
              placeholder="Enter your email"
              placeholderTextColor="#9AA0A6"
              style={styles.input}
              autoCapitalize="none"
              keyboardType="email-address"
            />
          </View>

          <Text style={styles.label}>Password</Text>
          <View style={styles.inputWrap}>
            <Ionicons name="lock-closed-outline" size={18} color="#9AA0A6" style={styles.leftIcon} />
            <TextInput
              value={password}
              onChangeText={setPassword}
              placeholder="••••••••"
              placeholderTextColor="#9AA0A6"
              style={styles.input}
              secureTextEntry={!showPass}
            />
            <TouchableOpacity onPress={() => setShowPass((s) => !s)} style={styles.eyeBtn}>
              <Ionicons name={showPass ? 'eye-off-outline' : 'eye-outline'} size={18} color="#9AA0A6" />
            </TouchableOpacity>
          </View>

          <TouchableOpacity style={styles.forgotBtn} onPress={() => navigation.navigate('ForgotPasswordPhone')}>
            <Text style={styles.forgotText}>Forgot password?</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.primaryBtn} onPress={handleLogin} disabled={loading}>
            {loading ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.primaryBtnText}>Login</Text>
            )}
          </TouchableOpacity>

          <View style={styles.dividerRow}>
            <View style={styles.dividerLine} />
            <Text style={styles.dividerText}>OR</Text>
            <View style={styles.dividerLine} />
          </View>

          <TouchableOpacity
            style={styles.secondaryBtn}
            onPress={() => navigation.navigate('Signup')}
          >
            <Text style={styles.secondaryBtnText}>Create new account</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.footer}>
          By continuing, you agree to Musaeid's{' '}
          <Text style={styles.footerLink} onPress={() => navigation.navigate('TermsConditions')}>Terms of Service</Text> and{' '}
          <Text style={styles.footerLink} onPress={() => navigation.navigate('PrivacyPolicy')}>Privacy Policy</Text>
        </Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  page: {
    flexGrow: 1,
    paddingHorizontal: 18,
    paddingTop: 54,
    paddingBottom: 22,
    justifyContent: 'center',
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    paddingHorizontal: 20,
    paddingTop: 24,
    paddingBottom: 18,
    borderWidth: 1,
    borderColor: '#EEF0F6',
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 6 },
    elevation: 2,
  },
  logoWrap: { alignItems: 'center', marginBottom: 12 },
  logoCircle: {
    width: 58,
    height: 58,
    borderRadius: 18,
    backgroundColor: '#1B1B6D',
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: 26,
    fontWeight: '900',
    color: '#101828',
    textAlign: 'center',
  },
  subtitle: {
    marginTop: 6,
    marginBottom: 18,
    color: '#6B7280',
    textAlign: 'center',
    fontSize: 13.5,
  },
  label: {
    marginTop: 10,
    marginBottom: 8,
    color: '#101828',
    fontWeight: '700',
    fontSize: 13,
  },
  inputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FBFBFD',
    borderWidth: 1,
    borderColor: '#E6E8F0',
    borderRadius: 14,
    height: 52,
    paddingHorizontal: 12,
  },
  leftIcon: { marginRight: 8 },
  input: {
    flex: 1,
    fontSize: 14.5,
    color: '#101828',
    paddingVertical: 0,
  },
  eyeBtn: {
    paddingLeft: 10,
    height: 52,
    justifyContent: 'center',
  },
  forgotBtn: { alignSelf: 'flex-end', marginTop: 10 },
  forgotText: { color: '#1B1B6D', fontWeight: '700', fontSize: 12.5 },
  primaryBtn: {
    marginTop: 14,
    height: 52,
    borderRadius: 14,
    backgroundColor: '#1B1B6D',
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryBtnText: { color: '#FFFFFF', fontWeight: '900', fontSize: 16 },
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 14,
  },
  dividerLine: { flex: 1, height: 1, backgroundColor: '#EEF0F6' },
  dividerText: { marginHorizontal: 10, color: '#98A2B3', fontWeight: '800', fontSize: 12 },
  secondaryBtn: {
    height: 52,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E6E8F0',
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryBtnText: { color: '#101828', fontWeight: '900', fontSize: 15 },
  footer: {
    marginTop: 14,
    textAlign: 'center',
    color: '#98A2B3',
    fontSize: 11.5,
    paddingHorizontal: 10,
  },
  footerLink: { color: '#1B1B6D', fontWeight: '800' },
});