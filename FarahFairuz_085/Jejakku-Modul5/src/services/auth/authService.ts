import { supabase } from './supabaseClient';
import { LoginCredentials, SignUpCredentials } from '../../types/auth';

/**
 * Normalisasi email agar spasi yang tidak sengaja dan huruf kapital
 * tidak menyebabkan email dianggap berbeda saat autentikasi.
 */
const normalizeEmail = (email: string) => email.trim().toLowerCase();

const getAuthError = (message: string) => {
  const normalized = message.toLowerCase();

  if (normalized.includes('invalid login credentials')) {
    return new Error(
      'Email atau kata sandi tidak cocok, atau akun belum terdaftar. ' +
      'Pastikan memakai akun Supabase Jejakku yang sama. Jika belum punya akun, ' +
      'pilih tab Daftar terlebih dahulu.'
    );
  }

  if (normalized.includes('email not confirmed')) {
    return new Error(
      'Email belum diverifikasi. Periksa kotak masuk email untuk tautan verifikasi Supabase.'
    );
  }

  if (
    normalized.includes('invalid api key') ||
    normalized.includes('apikey') ||
    normalized.includes('invalid jwt')
  ) {
    return new Error(
      'Konfigurasi Supabase tidak cocok. Periksa URL dan anon/publishable key pada file .env.'
    );
  }

  if (
    normalized.includes('failed to fetch') ||
    normalized.includes('network request failed')
  ) {
    return new Error(
      'Tidak dapat terhubung ke Supabase. Periksa koneksi internet dan konfigurasi .env.'
    );
  }

  return new Error(message);
};

export const authService = {
  signIn: async ({ email, password }: LoginCredentials) => {
    const { data, error } = await supabase.auth.signInWithPassword({
      email: normalizeEmail(email),
      password,
    });
    if (error) throw getAuthError(error.message);
    return data;
  },

  signUp: async ({ email, password, name }: SignUpCredentials) => {
    const normalizedEmail = normalizeEmail(email);
    const { data, error } = await supabase.auth.signUp({
      email: normalizedEmail,
      password,
      options: {
        data: {
          full_name: name?.trim() || normalizedEmail.split('@')[0],
        },
      },
    });
    if (error) throw getAuthError(error.message);
    return data;
  },

  signOut: async () => {
    const { error } = await supabase.auth.signOut();
    if (error) throw getAuthError(error.message);
  },

  getSession: async () => {
    const { data, error } = await supabase.auth.getSession();
    if (error) throw getAuthError(error.message);
    return data.session;
  },

  getUser: async () => {
    const { data, error } = await supabase.auth.getUser();
    if (error) throw getAuthError(error.message);
    return data.user;
  },
};
