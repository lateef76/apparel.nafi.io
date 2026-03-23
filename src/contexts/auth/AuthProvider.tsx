import { useEffect, useState, useMemo, useRef } from "react";
import { AuthContext } from "./AuthContext";
import { auth } from "../../lib/firebase";
import { onAuthStateChanged } from "firebase/auth";
import type { User, UserProfile } from "../../types/auth";
import {
  getUserProfile,
  signUpUser,
  signInUser,
  signOut as signOutUtil,
  signInWithGoogle,
} from "./authUtils";

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const initialized = useRef(false);



  useEffect(() => {
    let mounted = true;

    async function initialize() {
      if (initialized.current) return;
      
      try {
        const savedUser = localStorage.getItem("auth_user");
        const savedProfile = localStorage.getItem("auth_profile");

        if (savedUser && savedProfile) {
          try {
            const parsedUser = JSON.parse(savedUser) as User;
            const parsedProfile = JSON.parse(savedProfile) as UserProfile;
            
            if (mounted) {
              setUser(parsedUser);
              setProfile(parsedProfile);
            }
          } catch (e) {
            localStorage.removeItem("auth_user");
            localStorage.removeItem("auth_profile");
          }
        }

        if (window?.location?.hash && window.location.hash.includes('access_token')) {
          window.history.replaceState(null, "", window.location.pathname + window.location.search);
        }
      } catch (error) {
        console.error("Auth init error:", error);
      } finally {
        initialized.current = true;
      }
    }

    initialize();

    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (!mounted) return;

      if (import.meta.env.DEV) {
        console.log("Auth event:", firebaseUser ? firebaseUser.email : "none");
      }

      if (firebaseUser) {
        const currentUserProfile = await getUserProfile(firebaseUser.uid);
        const profileData: UserProfile = currentUserProfile || {
          id: firebaseUser.uid,
          email: firebaseUser.email,
          full_name: firebaseUser.displayName || firebaseUser.email,
          role: "user",
        };

        const userData: User = {
          uid: firebaseUser.uid,
          email: firebaseUser.email,
          displayName: firebaseUser.displayName,
        };

        if (mounted) {
          setUser(userData);
          setProfile(profileData);
          localStorage.setItem("auth_user", JSON.stringify(userData));
          localStorage.setItem("auth_profile", JSON.stringify(profileData));
        }
      } else {
        if (mounted) {
          setUser(null);
          setProfile(null);
          localStorage.removeItem("auth_user");
          localStorage.removeItem("auth_profile");
        }
      }

      if (mounted) setLoading(false);
    });

    return () => {
      mounted = false;
      unsubscribe();
    };
  }, []);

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
      signUp: signUpUser,
      signIn: signInUser,
      signOut,
      signInWithGoogle,
      isAdmin: profile?.role === "admin",
    }),
    [user, profile, loading],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
