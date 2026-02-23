// src/components/AuthDebugger.jsx
import { useEffect } from "react";
import { auth } from "../lib/firebase";
import { onAuthStateChanged } from "firebase/auth";
import { useAuth } from "../hooks/useAuth";

export default function AuthDebugger() {
  const authContext = useAuth();

  useEffect(() => {
    const checkAuth = async () => {
      console.log("🔍 Checking auth state...");

      // Check localStorage
      const token = localStorage.getItem("firebase_auth_token");
      console.log("📦 localStorage token:", token ? "exists" : "none");

      // Check current user
      const currentUser = auth.currentUser;
      console.log(
        "🔑 Current user:",
        currentUser ? "active" : "none",
        currentUser
          ? JSON.stringify(
              { uid: currentUser.uid, email: currentUser.email },
              null,
              2,
            )
          : null,
      );
    };

    checkAuth();
    window.addEventListener("load", checkAuth);

    const unsubscribe = onAuthStateChanged(auth, (user) => {
      console.log(
        "AuthDebugger onAuthStateChanged ->",
        user ? "SIGNED_IN" : "SIGNED_OUT",
        user
          ? JSON.stringify({ uid: user.uid, email: user.email }, null, 2)
          : null,
      );
    });

    console.log("AuthContext initial:", {
      user: authContext.user,
      profile: authContext.profile,
      loading: authContext.loading,
    });

    return () => {
      unsubscribe();
      window.removeEventListener("load", checkAuth);
    };
  }, []);

  useEffect(() => {
    console.log("AuthContext changed:", {
      user: authContext.user,
      profile: authContext.profile,
      loading: authContext.loading,
    });
  }, [authContext.user, authContext.profile, authContext.loading]);

  return null;
}
