// src/types/auth.ts
export interface User {
  uid: string;
  email: string | null;
  displayName: string | null;
}

export interface UserProfile {
  id: string;
  email: string | null;
  full_name: string | null;
  role: "user" | "admin";
  photo_url?: string | null;
  photoURL?: string | null;
  created_at?: string;
  updated_at?: string;
}
