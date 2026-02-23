// src/contexts/auth/AuthProvider.jsx
import { useEffect, useState, useCallback, useMemo } from "react";
import { AuthContext } from "./AuthContext";
import { auth } from "../../lib/firebase";
import { onAuthStateChanged } from "firebase/auth";
import {
  getProfile,
  signUp,
  signIn,
  signOut as signOutUtil,
  signInWithGoogle,
} from "./authUtils";

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchProfile = useCallback(async (userId) => {
    const profile = await getProfile(userId);
    setProfile(profile);
    return profile;
  }, []);

  useEffect(() => {
    let mounted = true;
    let authInitialized = false;

    async function initialize() {
      try {
        // Restore auth state from localStorage immediately to avoid flash
        const savedUser = localStorage.getItem("auth_user");
        const savedProfile = localStorage.getItem("auth_profile");

        if (savedUser && savedProfile) {
          try {
            setUser(JSON.parse(savedUser));
            setProfile(JSON.parse(savedProfile));
          } catch (e) {
            // Invalid stored data, clear it
            localStorage.removeItem("auth_user");
            localStorage.removeItem("auth_profile");
          }
        }

        // If there's a leftover URL hash (from OAuth) clear it to avoid showing '/#'
        if (window?.location?.hash) {
          window.history.replaceState(
            null,
            "",
            window.location.pathname + window.location.search,
          );
        }
      } catch (error) {
        console.error("Error initializing auth:", error);
      }
    }

    initialize();

    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (!mounted) return;

      authInitialized = true;

      // Only log in development
      if (import.meta.env.DEV) {
        console.log(
          "Auth state changed:",
          firebaseUser ? firebaseUser.email : "No user",
        );
      }

      if (firebaseUser) {
        // clear URL hash when sign-in event occurs (OAuth redirect)
        try {
          if (window?.location?.hash) {
            window.history.replaceState(
              null,
              "",
              window.location.pathname + window.location.search,
            );
          }
        } catch (e) {
          /* ignore */
        }

        setUser(firebaseUser);
        let profile = await getProfile(firebaseUser.uid);
        if (!profile) {
          profile = {
            id: firebaseUser.uid,
            email: firebaseUser.email,
            full_name: firebaseUser.displayName || firebaseUser.email,
            role: "user",
          };
        }
        setProfile(profile);

        // Save to localStorage for faster hydration on next load
        localStorage.setItem(
          "auth_user",
          JSON.stringify({
            uid: firebaseUser.uid,
            email: firebaseUser.email,
            displayName: firebaseUser.displayName,
          }),
        );
        localStorage.setItem("auth_profile", JSON.stringify(profile));
      } else {
        setUser(null);
        setProfile(null);
        localStorage.removeItem("auth_user");
        localStorage.removeItem("auth_profile");
      }

      setLoading(false);
    });

    return () => {
      mounted = false;
      try {
        unsubscribe?.();
      } catch (err) {
        // ignore
      }
    };
  }, [fetchProfile]);

  async function signOut() {
    setUser(null);
    setProfile(null);
    try {
      await signOutUtil();
      window.location.href = "/";
    } catch (error) {
      console.error("Logout error:", error);
    }
  }

  // Memoize the context value to prevent unnecessary re-renders
  const value = useMemo(
    () => ({
      user,
      profile,
      loading,
      signUp,
      signIn,
      signOut,
      signInWithGoogle,
      isAdmin: profile?.role === "admin",
    }),
    [user, profile, loading],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
