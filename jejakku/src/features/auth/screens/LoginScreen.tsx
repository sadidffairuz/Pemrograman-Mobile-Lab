import React, { useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useAuth } from '../hooks/useAuth';
import { colors } from '../../../shared/constants/colors';
import { AuthHeader } from '../components/AuthHeader';
import { AuthTabBar } from '../components/AuthTabBar';
import { SocialAuthButton } from '../components/SocialAuthButton';
import { dialogService } from '../../../shared/services/dialogService';

export default function LoginScreen() {
  const router = useRouter();
  const { signIn, signUp, clearError } = useAuth();

  const [isRegister, setIsRegister] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({ email: '', password: '' });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleTabChange = (register: boolean) => {
    setIsRegister(register);
    setErrors({ email: '', password: '' });
    clearError();
  };

  const showAuthError = (message = '') => {
    if (/invalid login credentials/i.test(message)) {
      setErrors({ email: '', password: 'Email atau sandi salah.' });
    } else if (/already registered/i.test(message)) {
      setErrors({ email: 'Email sudah terdaftar.', password: '' });
    } else if (/email not confirmed/i.test(message)) {
      setErrors({ email: 'Email belum dikonfirmasi.', password: '' });
    } else if (/network|fetch/i.test(message)) {
      setErrors({ email: '', password: 'Tidak ada koneksi internet.' });
    } else {
      setErrors({ email: '', password: message || 'Gagal. Coba lagi.' });
    }
  };

  const handleSubmit = async () => {
    const trimmedEmail = email.trim();
    const next = {
      email: !trimmedEmail
        ? 'Email wajib diisi.'
        : !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)
          ? 'Format email salah.'
          : '',
      password: !password
        ? 'Sandi wajib diisi.'
        : password.length < 6
          ? 'Sandi minimal 6 karakter.'
          : '',
    };
    setErrors(next);
    if (next.email || next.password) return;

    setIsSubmitting(true);
    const res = isRegister
      ? await signUp({
          email: trimmedEmail,
          password,
          name: name.trim() || undefined,
        })
      : await signIn({ email: trimmedEmail, password });
    setIsSubmitting(false);

    if (!res.success) {
      showAuthError(res.error);
    } else if (isRegister) {
      dialogService.alert(
        'Pendaftaran Berhasil',
        'Akunmu telah dibuat. Kamu sekarang dapat menjelajahi Jejakku.',
        () => router.replace('/'),
      );
    } else {
      router.replace('/');
    }
  };

  const handleSocialAuth = () => {
    dialogService.alert(
      'Login Google',
      'Integrasi Google OAuth menggunakan protokol WebBrowser Supabase siap dihubungkan.',
    );
  };

  return (
    <SafeAreaView style={styles.screen}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={{ flex: 1 }}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <AuthHeader isRegister={isRegister} />

          <AuthTabBar isRegister={isRegister} onTabChange={handleTabChange} />

          <View style={styles.form}>
            {isRegister && (
              <View style={styles.inputGroup}>
                <Text style={styles.label}>Nama Lengkap (Opsional)</Text>
                <View style={styles.inputWrapper}>
                  <Ionicons
                    name="person-outline"
                    size={18}
                    color={colors.textLight}
                    style={styles.inputIcon}
                  />
                  <TextInput
                    value={name}
                    onChangeText={setName}
                    placeholder="isi nama kamu"
                    placeholderTextColor={colors.textLight}
                    style={styles.input}
                    autoCapitalize="words"
                  />
                </View>
              </View>
            )}

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Alamat Email</Text>
              <View style={[styles.inputWrapper, !!errors.email && styles.inputError]}>
                <Ionicons
                  name="mail-outline"
                  size={18}
                  color={colors.textLight}
                  style={styles.inputIcon}
                />
                <TextInput
                  value={email}
                  onChangeText={(value) => {
                    setEmail(value);
                    setErrors((previous) => ({ ...previous, email: '' }));
                  }}
                  placeholder="nama@gmail.com"
                  placeholderTextColor={colors.textLight}
                  style={styles.input}
                  keyboardType="email-address"
                  autoCapitalize="none"
                />
              </View>
              {!!errors.email && (
                <Text style={styles.errorText}>{errors.email}</Text>
              )}
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Kata Sandi</Text>
              <View style={[styles.inputWrapper, !!errors.password && styles.inputError]}>
                <Ionicons
                  name="lock-closed-outline"
                  size={18}
                  color={colors.textLight}
                  style={styles.inputIcon}
                />
                <TextInput
                  value={password}
                  onChangeText={(value) => {
                    setPassword(value);
                    setErrors((previous) => ({ ...previous, password: '' }));
                  }}
                  placeholder="Minimal 6 karakter"
                  placeholderTextColor={colors.textLight}
                  style={styles.input}
                  secureTextEntry={!showPassword}
                  autoCapitalize="none"
                />
                <Pressable
                  onPress={() => setShowPassword(!showPassword)}
                  style={styles.eyeIcon}
                >
                  <Ionicons
                    name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                    size={18}
                    color={colors.textLight}
                  />
                </Pressable>
              </View>
              {!!errors.password && (
                <Text style={styles.errorText}>{errors.password}</Text>
              )}
            </View>

            <Pressable
              style={({ pressed }) => [
                styles.primaryButton,
                pressed && styles.buttonPressed,
                isSubmitting && styles.buttonDisabled,
              ]}
              onPress={handleSubmit}
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <ActivityIndicator size="small" color="#fff" />
              ) : (
                <Text style={styles.primaryButtonText}>
                  {isRegister ? 'Buat Akun Petualang' : 'Masuk ke Jejakku'}
                </Text>
              )}
            </Pressable>
          </View>

          <View style={styles.dividerRow}>
            <View style={styles.dividerLine} />
            <Text style={styles.dividerText}>atau lanjutkan dengan</Text>
            <View style={styles.dividerLine} />
          </View>

          <SocialAuthButton onPress={handleSocialAuth} disabled={isSubmitting} />

          <Text style={styles.footerNote}>
            Dengan melanjutkan, kamu menyetujui Ketentuan & Kebijakan Privasi
            Jejakku. ✦
          </Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  inputError: { borderColor: colors.danger },
  errorText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.danger,
    marginTop: 6,
  },
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollContent: {
    paddingHorizontal: 22,
    paddingTop: 28,
    paddingBottom: 40,
  },
  form: {
    gap: 14,
  },
  inputGroup: {
    gap: 6,
  },
  label: {
    fontSize: 12,
    fontWeight: '800',
    color: colors.text,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 16,
    paddingHorizontal: 14,
    height: 50,
  },
  inputIcon: {
    marginRight: 10,
  },
  input: {
    flex: 1,
    fontSize: 14,
    color: colors.text,
    padding: 0,
  },
  eyeIcon: {
    padding: 6,
  },
  primaryButton: {
    backgroundColor: colors.primary,
    borderRadius: 16,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
    elevation: 2,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
  },
  buttonPressed: {
    opacity: 0.85,
  },
  buttonDisabled: {
    opacity: 0.65,
  },
  primaryButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '800',
  },
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginVertical: 22,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: colors.border,
  },
  dividerText: {
    fontSize: 11,
    color: colors.textLight,
    fontWeight: '600',
  },
  footerNote: {
    textAlign: 'center',
    fontSize: 10,
    color: colors.textLight,
    marginTop: 26,
    lineHeight: 16,
  },
});
