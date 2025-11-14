import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';
import { Platform } from 'react-native';
import { createBrowserClient } from '@supabase/ssr';

const supabaseUrl = 'https://ldabzfgliwfgixbnbwpz.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImxkYWJ6ZmdsaXdmZ2l4Ym5id3B6Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTk0NDI4MjksImV4cCI6MjA3NTAxODgyOX0.WaT3eVokoriqMe1e1nrrYitRoJKjaSz9g0a4FMj9naU';

export const supabase =
  Platform.OS === 'web'
    ? createBrowserClient(supabaseUrl, supabaseAnonKey)
    : createClient(supabaseUrl, supabaseAnonKey, {
        auth: {
          storage: AsyncStorage,
          autoRefreshToken: true,
          persistSession: true,
          detectSessionInUrl: false,
        },
      });
  