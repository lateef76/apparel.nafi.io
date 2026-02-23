// src/contexts/auth/authUtils.js
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut as firebaseSignOut,
  GoogleAuthProvider,
  signInWithPopup,
  updateProfile,
} from "firebase/auth";
import { collection, doc, getDoc, setDoc } from "firebase/firestore";
import { auth, db } from "../../lib/firebase";

// Constants
export const AUTH_ROLES = {
  USER: "user",
  ADMIN: "admin",
};

export const AUTH_ERRORS = {
  INVALID_CREDENTIALS: "Invalid email or password",
  EMAIL_NOT_CONFIRMED: "Please confirm your email",
  GOOGLE_AUTH_FAILED: "Google authentication failed",
};

export function mapAuthError(error) {
  const code = error?.code || "";

  switch (code) {
    case "auth/invalid-credential":
    case "auth/wrong-password":
      return "Email or password is incorrect.";
    case "auth/user-not-found":
      return "No account found for that email.";
    case "auth/invalid-email":
      return "Please enter a valid email address.";
    case "auth/user-disabled":
      return "This account has been disabled.";
    case "auth/email-already-in-use":
      return "An account with this email already exists.";
    case "auth/weak-password":
      return "Password is too weak. Use at least 6 characters.";
    case "auth/too-many-requests":
      return "Too many attempts. Please try again later.";
    case "auth/network-request-failed":
      return "Network error. Check your connection and try again.";
    case "auth/expired-action-code":
      return "This reset link has expired. Request a new one.";
    case "auth/invalid-action-code":
      return "This reset link is invalid. Request a new one.";
    default:
      return error?.message || "Something went wrong. Please try again.";
  }
}

// Helper functions
export async function getProfile(userId) {
  try {
    const userDocRef = doc(db, "users", userId);
    const userDocSnap = await getDoc(userDocRef);

    if (userDocSnap.exists()) {
      return userDocSnap.data();
    }
    return null;
  } catch (err) {
    console.error("getProfile exception:", err);
    return null;
  }
}

export async function signUp(email, password, fullName) {
  try {
    const userCredential = await createUserWithEmailAndPassword(
      auth,
      email,
      password,
    );

    // Update display name
    await updateProfile(userCredential.user, {
      displayName: fullName,
    });

    // Create user document in Firestore
    await setDoc(doc(db, "users", userCredential.user.uid), {
      id: userCredential.user.uid,
      email: email,
      full_name: fullName,
      role: "user",
      created_at: new Date().toISOString(),
    });

    return { data: userCredential, error: null };
  } catch (error) {
    return { data: null, error };
  }
}

export async function signIn(email, password) {
  try {
    const userCredential = await signInWithEmailAndPassword(
      auth,
      email,
      password,
    );
    return { data: userCredential, error: null };
  } catch (error) {
    return { data: null, error };
  }
}

export async function signOut() {
  await firebaseSignOut(auth);
}

// Google Sign In
export async function signInWithGoogle() {
  try {
    const provider = new GoogleAuthProvider();
    const result = await signInWithPopup(auth, provider);

    // Create user document if doesn't exist
    const userDocRef = doc(db, "users", result.user.uid);
    const userDocSnap = await getDoc(userDocRef);

    if (!userDocSnap.exists()) {
      await setDoc(userDocRef, {
        id: result.user.uid,
        email: result.user.email,
        full_name: result.user.displayName || result.user.email,
        role: "user",
        created_at: new Date().toISOString(),
      });
    }

    return { data: result, error: null };
  } catch (error) {
    return { data: null, error };
  }
}
