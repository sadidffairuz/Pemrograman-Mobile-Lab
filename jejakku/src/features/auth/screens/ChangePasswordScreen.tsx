import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import ScreenLayout, {
  screenStyles,
} from '../../../shared/components/ScreenLayout';
import { colors } from '../../../shared/constants/colors';
import { dialogService } from '../../../shared/services/dialogService';
import { useAuth } from '../hooks/useAuth';
import { authService } from '../services/authService';

const MIN_LENGTH = 6;
const FIELDS = [
  { key: 'current', label: 'Sandi lama' },
  { key: 'next', label: 'Sandi baru' },
  { key: 'confirm', label: 'Ulangi sandi baru' },
] as const;

export default function ChangePasswordScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const [form, setForm] = useState({ current: '', next: '', confirm: '' });
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [visible, setVisible] = useState({
    current: false,
    next: false,
    confirm: false,
  });

  const save = async () => {
    if (!user?.email) return;
    if (!form.current) return setError('Isi sandi lama.');
    if (form.next.length < MIN_LENGTH)
      return setError(`Sandi baru minimal ${MIN_LENGTH} karakter.`);
    if (form.next !== form.confirm)
      return setError('Ulangan sandi baru tidak sama.');

    setError('');
    setSaving(true);
    try {
      await authService.changePassword(user.email, form.current, form.next);
      dialogService.alert('Berhasil', 'Sandi kamu sudah diganti.', () =>
        router.back(),
      );
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Gagal mengganti sandi.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <ScreenLayout title="Keamanan & Sandi">
      <View style={screenStyles.card}>
        {FIELDS.map(({ key, label }) => (
          <View key={key}>
            <Text style={screenStyles.body}>{label}</Text>
            <View style={styles.inputRow}>
              <TextInput
                style={styles.input}
                secureTextEntry={!visible[key]}
                autoCapitalize="none"
                value={form[key]}
                onChangeText={(value) =>
                  setForm((previous) => ({ ...previous, [key]: value }))
                }
                accessibilityLabel={label}
              />
              <Pressable
                style={styles.eye}
                onPress={() =>
                  setVisible((previous) => ({
                    ...previous,
                    [key]: !previous[key],
                  }))
                }
                accessibilityRole="button"
                accessibilityLabel={`${visible[key] ? 'Sembunyikan' : 'Tampilkan'} ${label}`}
              >
                <Ionicons
                  name={visible[key] ? 'eye-off-outline' : 'eye-outline'}
                  size={18}
                  color={colors.textLight}
                />
              </Pressable>
            </View>
          </View>
        ))}
        {!!error && <Text style={styles.error}>{error}</Text>}
        <Pressable style={screenStyles.button} onPress={save} disabled={saving}>
          <Text style={screenStyles.buttonText}>
            {saving ? 'Menyimpan...' : 'Simpan sandi baru'}
          </Text>
        </Pressable>
      </View>
    </ScreenLayout>
  );
}

const styles = StyleSheet.create({
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 6,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
  },
  input: {
    flex: 1,
    paddingHorizontal: 14,
    paddingVertical: 10,
    color: colors.text,
  },
  eye: { padding: 12 },
  error: { fontSize: 12, fontWeight: '700', color: colors.danger },
});
