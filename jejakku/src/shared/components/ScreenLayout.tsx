import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import type { ReactNode } from 'react';
import {
  KeyboardAvoidingView,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors } from '../constants/colors';

interface ScreenLayoutProps {
  title: string;
  children: ReactNode;
}

/** Kerangka halaman turunan: jarak aman, tombol kembali, judul, dan isi. */
export default function ScreenLayout({ title, children }: ScreenLayoutProps) {
  const router = useRouter();
  const back = () => (router.canGoBack() ? router.back() : router.replace('/'));

  return (
    <SafeAreaView style={styles.screen}>
      <KeyboardAvoidingView behavior="padding" style={{ flex: 1 }}>
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.header}>
            <Pressable
              onPress={back}
              style={styles.back}
              accessibilityRole="button"
              accessibilityLabel="Kembali"
            >
              <Ionicons name="arrow-back" size={21} color={colors.text} />
            </Pressable>
            <Text style={styles.title}>{title}</Text>
          </View>
          {children}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

export const screenStyles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 18,
    marginBottom: 14,
    gap: 10,
  },
  heading: { fontSize: 15, fontWeight: '800', color: colors.text },
  body: { fontSize: 13, lineHeight: 20, color: colors.textSecondary },
  button: {
    backgroundColor: colors.primary,
    borderRadius: 15,
    padding: 15,
    alignItems: 'center',
  },
  buttonText: { color: colors.white, fontWeight: '800' },
});

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: 22, paddingBottom: 40 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 20 },
  back: {
    width: 40,
    height: 40,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  title: { flex: 1, fontSize: 22, fontWeight: '900', color: colors.text },
});
