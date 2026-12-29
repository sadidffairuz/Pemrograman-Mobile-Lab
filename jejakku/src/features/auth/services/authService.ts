import { supabase } from './supabaseClient';
import { LoginCredentials, SignUpCredentials } from '../types/auth';

export const authService = {
  signIn: async ({ email, password }: LoginCredentials) => {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    if (error) throw error;
    return data;
  },

  signUp: async ({ email, password, name }: SignUpCredentials) => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: name || email.split('@')[0],
        },
      },
    });
    if (error) throw error;
    return data;
  },

  // Sandi lama diperiksa dulu dengan login ulang, baru sandi diganti
  changePassword: async (
    email: string,
    currentPassword: string,
    newPassword: string,
  ) => {
    const check = await supabase.auth.signInWithPassword({
      email,
      password: currentPassword,
    });
    if (check.error) throw new Error('Sandi lama salah atau koneksi bermasalah.');
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    if (error) throw error;
  },

  signOut: async () => {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
  },

  getSession: async () => {
    const { data, error } = await supabase.auth.getSession();
    if (error) throw error;
    return data.session;
  },

  getUser: async () => {
    const { data, error } = await supabase.auth.getUser();
    if (error) throw error;
    return data.user;
  },
};
