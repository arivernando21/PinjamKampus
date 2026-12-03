
import { supabase } from '../lib/supabase';

export type RegisterData = {
  fullName: string;
  email: string;
  password: string;
};

export type LoginData = {
  email: string;
  password: string;
};

export const authService = {
  async register({
    fullName,
    email,
    password,
  }: RegisterData) {
    const { data, error } = await supabase.auth.signUp({
      email: email.trim().toLowerCase(),
      password,
      options: {
        data: {
          full_name: fullName.trim(),
        },
      },
    });

    if (error) {
      throw error;
    }

    return data;
  },

  async login({ email, password }: LoginData) {
    const { data, error } =
      await supabase.auth.signInWithPassword({
        email: email.trim().toLowerCase(),
        password,
      });

    if (error) {
      throw error;
    }

    return data;
  },

  async logout() {
    const { error } = await supabase.auth.signOut();

    if (error) {
      throw error;
    }
  },

  async getSession() {
    const { data, error } =
      await supabase.auth.getSession();

    if (error) {
      throw error;
    }

    return data.session;
  },

  async getCurrentUser() {
    const { data, error } =
      await supabase.auth.getUser();

    if (error) {
      throw error;
    }

    return data.user;
  },
};
