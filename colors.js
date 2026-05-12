import { Ionicons } from '@expo/vector-icons';
import { useMemo, useState } from 'react';
import {
  Alert,
  Keyboard,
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
import { setCurrentUser, generateOtp } from '../utils/session';

export default function Signup({ navigation }) {
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [pass, setPass] = useState('');
  const [confirm, setConfirm] = useState('');
  const [agree, setAgree] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);

  const emailValid = useMemo(() => email.includes('@'), [email]);

  const passValid = useMemo(() => {
    const hasUpper = /[A-Z]/.test(pass);
    const hasLower = /[a-z]/.test(pass);
    const hasNumber = /[0-9]/.test(pass);
    const hasSymbol = /[^A-Za-z0-9]/.test(pass);
    const hasLength = pass.length >= 8;

    return hasUpper && hasLower && hasNumber && hasSymbol && hasLength;
  }, [pass]);

  const confirmValid = useMemo(() => confirm === pass && confirm.length > 0, [confirm, pass]);

  const canSubmit =
    emailValid &&
    passValid &&
    confirmValid &&
    agree &&
    fullName.trim().length > 0 &&
    phone.trim().length > 0;

  const handleCreate = async () => {
    if (!canSubmit) {
      Alert.alert('Missing Data', 'Please complete all fields correctly');
      return;
    }

    try {
      setLoading(true);
      const cleanEmail = email.trim().toLowerCase();

      const existing = await findUserByEmail(cleanEmail);
      if (existing) {
        Alert.alert('Account exists', 'This email is already registered. Please login with it.');
        return;
      }

      const { error: signUpError } = await supabase.auth.signUp({
        email: cleanEmail,
        password: pass,
      });

      // Supabase may require email confirmation in some projects. For the demo app,
      // we still create the real customer profile in the database so the full flow works.
      if (signUpError) console.log('Supabase auth signup warning:', signUpError.message);

      const userRow = await ensureUserProfile({
        email: cleanEmail,
        password: pass,
        fullName,
        phone,
        location: 'Dammam',
      });

      setCurrentUser(userRow);
      const otp = generateOtp();
      Alert.alert('Verification code sent', `Demo OTP: ${otp}`);
      navigation.replace('OTPVerification', { phone: phone.trim(), email: cleanEmail });
    } catch (error) {
      Alert.alert('Sign Up Error', error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.screen}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        onTouchStart={() => Keyboard.dismiss()}
        onScrollBeginDrag={() => Keyboard.dismiss()}
      >
        <View style={styles.card}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
            <Ionicons name="arrow-back" size={18} color="#111827" />
          </TouchableOpacity>

          <Text style={styles.topSmall}>Create account</Text>
          <Text style={styles.title}>Join Musaeid</Text>
          <Text style={styles.subtitle}>
            Fill in your details to get started with{'\n'}your new account.
          </Text>

          <Text style={styles.label}>Full name</Text>
          <View style={styles.inputWrap}>
            <Ionicons name="person-outline" size={18} color="#9AA0A6" style={styles.leftIcon} />
            <TextInput
              value={fullName}
              onChangeText={setFullName}
              placeholder="John Doe"
              placeholderTextColor="#9AA0A6"
              style={styles.input}
            />
          </View>

          <Text style={styles.label}>Phone number</Text>
          <View style={styles.inputWrap}>
            <Ionicons name="call-outline" size={18} color="#9AA0A6" style={styles.leftIcon} />
            <TextInput
              value={phone}
              onChangeText={setPhone}
              placeholder="+966 5X XXX XXXX"
              placeholderTextColor="#9AA0A6"
              style={styles.input}
              keyboardType="phone-pad"
            />
          </View>

          <Text style={styles.label}>Email address</Text>
          <View style={[styles.inputWrap, !emailValid && email.length > 0 ? styles.inputError : null]}>
            <Ionicons name="mail-outline" size={18} color="#9AA0A6" style={styles.leftIcon} />
            <TextInput
              value={email}
              onChangeText={setEmail}
              placeholder="example@musaied.com"
              placeholderTextColor="#9AA0A6"
              style={styles.input}
              keyboardType="email-address"
              autoCapitalize="none"
            />
          </View>

          {!emailValid && email.length > 0 ? (
            <Text style={styles.errorText}>Email is incomplete</Text>
          ) : null}

          <Text style={styles.label}>Password</Text>
          <View style={styles.inputWrap}>
            <Ionicons name="lock-closed-outline" size={18} color="#9AA0A6" style={styles.leftIcon} />
            <TextInput
              value={pass}
              onChangeText={setPass}
              placeholder="••••••••"
              placeholderTextColor="#9AA0A6"
              style={styles.input}
              secureTextEntry={!showPass}
            />
            <TouchableOpacity onPress={() => setShowPass((s) => !s)} style={styles.eyeBtn}>
              <Ionicons name={showPass ? 'eye-off-outline' : 'eye-outline'} size={18} color="#9AA0A6" />
            </TouchableOpacity>
          </View>

          <Text style={styles.passwordHint}>
            Password must be at least 8 characters and include uppercase, lowercase, number, and symbol.
          </Text>

          {!passValid && pass.length > 0 ? (
            <Text style={styles.errorText}>
              Password must include uppercase, lowercase, number, symbol, and be at least 8 characters.
            </Text>
          ) : null}

          <Text style={styles.label}>Confirm password</Text>
          <View style={[styles.inputWrap, !confirmValid && confirm.length > 0 ? styles.inputError : null]}>
            <Ionicons name="key-outline" size={18} color="#9AA0A6" style={styles.leftIcon} />
            <TextInput
              value={confirm}
              onChangeText={setConfirm}
              placeholder="••••••••"
              placeholderTextColor="#9AA0A6"
              style={styles.input}
              secureTextEntry={!showPass}
            />
          </View>

          {!confirmValid && confirm.length > 0 ? (
            <Text style={styles.errorText}>Passwords do not match</Text>
          ) : null}

          <TouchableOpacity style={styles.termsRow} onPress={() => setAgree((a) => !a)}>
            <View style={[styles.checkbox, agree ? styles.checkboxOn : null]}>
              {agree ? <Ionicons name="checkmark" size={14} color="#fff" /> : null}
            </View>

            <Text style={styles.termsText}>
              I agree to the <Text style={styles.link} onPress={() => navigation.navigate('TermsConditions')}>Terms & Conditions</Text> and{' '}
              <Text style={styles.link} onPress={() => navigation.navigate('PrivacyPolicy')}>Privacy Policy</Text>.
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.primaryBtn, !canSubmit ? { opacity: 0.5 } : null]}
            onPress={handleCreate}
            disabled={!canSubmit || loading}
          >
            {loading ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.primaryBtnText}>Create account</Text>
            )}
          </TouchableOpacity>

          <TouchableOpacity onPress={() => navigation.navigate('Login')}>
            <Text style={styles.bottomText}>
              Already have an account? <Text style={styles.link}>Log in</Text>
            </Text>
          </TouchableOpacity>
        </View>

        <View style={{ height: 120 }} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#F3F4F8' },
  scrollContent: {
    paddingHorizontal: 18,
    paddingTop: 52,
    paddingBottom: 18,
  },
  card: {
    alignSelf: 'center',
    width: '100%',
    maxWidth: 420,
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    paddingHorizontal: 20,
    paddingTop: 52,
    paddingBottom: 18,
    borderWidth: 1,
    borderColor: '#EEF0F6',
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 6 },
    elevation: 2,
  },
  backBtn: {
    width: 44,
    height: 44,
    borderRadius: 16,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  topSmall: { textAlign: 'center', color: '#111827', fontWeight: '800', marginBottom: 8 },
  title: { fontSize: 28, fontWeight: '900', color: '#101828', textAlign: 'center', marginBottom: 8 },
  subtitle: { color: '#6B7280', textAlign: 'center', marginBottom: 16, lineHeight: 18, fontSize: 13.5 },
  label: { marginTop: 10, marginBottom: 8, color: '#101828', fontWeight: '700', fontSize: 13 },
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
  inputError: { borderColor: '#FCA5A5' },
  leftIcon: { marginRight: 8 },
  input: { flex: 1, fontSize: 14.5, color: '#101828', paddingVertical: 0 },
  eyeBtn: { paddingLeft: 10, height: 52, justifyContent: 'center' },
  passwordHint: {
    marginTop: 6,
    color: '#6B7280',
    fontSize: 11.5,
    lineHeight: 16,
  },
  errorText: { marginTop: 6, color: '#EF4444', fontSize: 12, fontWeight: '700' },
  termsRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 10, marginTop: 14 },
  checkbox: {
    width: 18,
    height: 18,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#D1D5DB',
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  checkboxOn: { backgroundColor: '#1B1B6D', borderColor: '#1B1B6D' },
  termsText: { flex: 1, color: '#6B7280', fontSize: 12.5, lineHeight: 18 },
  link: { color: '#1B1B6D', fontWeight: '900' },
  primaryBtn: {
    marginTop: 16,
    height: 52,
    borderRadius: 14,
    backgroundColor: '#1B1B6D',
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryBtnText: { color: '#FFFFFF', fontWeight: '900', fontSize: 16 },
  bottomText: { marginTop: 14, textAlign: 'center', color: '#98A2B3', fontSize: 12.5, fontWeight: '700' },
});