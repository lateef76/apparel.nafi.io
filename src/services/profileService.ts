// src/services/profileService.ts
import { doc, updateDoc, getDoc, collection, query, where, getDocs, orderBy, limit } from 'firebase/firestore';
import { updateProfile, updatePassword, updateEmail, EmailAuthProvider, reauthenticateWithCredential } from 'firebase/auth';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { db, auth, storage } from '../lib/firebase';
import type { Address, Order } from '../types';

export interface UserProfile {
  id: string;
  email: string;
  full_name: string;
  phone?: string;
  photoURL?: string;
  role: 'user' | 'admin';
  created_at: string;
  addresses?: Address[];
}

/**
 * Update user profile information in Firestore
 */
export async function updateUserProfile(userId: string, data: Partial<UserProfile>) {
  try {
    const userRef = doc(db, 'users', userId);
    await updateDoc(userRef, {
      ...data,
      updated_at: new Date().toISOString(),
    });
    return { success: true, error: null };
  } catch (error) {
    console.error('Error updating profile:', error);
    return { success: false, error };
  }
}

/**
 * Update Firebase Auth display name
 */
export async function updateDisplayName(displayName: string) {
  try {
    if (!auth.currentUser) throw new Error('No user logged in');
    await updateProfile(auth.currentUser, { displayName });
    return { success: true, error: null };
  } catch (error) {
    console.error('Error updating display name:', error);
    return { success: false, error };
  }
}

/**
 * Update user password (requires re-authentication)
 */
export async function changePassword(currentPassword: string, newPassword: string) {
  try {
    if (!auth.currentUser || !auth.currentUser.email) {
      throw new Error('No user logged in');
    }

    // Re-authenticate user first
    const credential = EmailAuthProvider.credential(
      auth.currentUser.email,
      currentPassword
    );
    await reauthenticateWithCredential(auth.currentUser, credential);

    // Update password
    await updatePassword(auth.currentUser, newPassword);
    return { success: true, error: null };
  } catch (error: any) {
    console.error('Error changing password:', error);
    let message = 'Failed to change password';
    
    if (error.code === 'auth/wrong-password') {
      message = 'Current password is incorrect';
    } else if (error.code === 'auth/weak-password') {
      message = 'New password is too weak';
    }
    
    return { success: false, error: { message } };
  }
}

/**
 * Update user email (requires re-authentication)
 */
export async function changeEmail(password: string, newEmail: string) {
  try {
    if (!auth.currentUser || !auth.currentUser.email) {
      throw new Error('No user logged in');
    }

    // Re-authenticate user first
    const credential = EmailAuthProvider.credential(
      auth.currentUser.email,
      password
    );
    await reauthenticateWithCredential(auth.currentUser, credential);

    // Update email
    await updateEmail(auth.currentUser, newEmail);
    
    // Update in Firestore
    const userRef = doc(db, 'users', auth.currentUser.uid);
    await updateDoc(userRef, {
      email: newEmail,
      updated_at: new Date().toISOString(),
    });

    return { success: true, error: null };
  } catch (error: any) {
    console.error('Error changing email:', error);
    let message = 'Failed to change email';
    
    if (error.code === 'auth/wrong-password') {
      message = 'Password is incorrect';
    } else if (error.code === 'auth/email-already-in-use') {
      message = 'This email is already in use';
    } else if (error.code === 'auth/invalid-email') {
      message = 'Invalid email address';
    }
    
    return { success: false, error: { message } };
  }
}

/**
 * Upload profile picture
 */
export async function uploadProfilePicture(userId: string, file: File) {
  try {
    const storageRef = ref(storage, `profile-pictures/${userId}`);
    await uploadBytes(storageRef, file);
    const photoURL = await getDownloadURL(storageRef);

    // Update in Firebase Auth
    if (auth.currentUser) {
      await updateProfile(auth.currentUser, { photoURL });
    }

    // Update in Firestore
    const userRef = doc(db, 'users', userId);
    await updateDoc(userRef, {
      photoURL,
      updated_at: new Date().toISOString(),
    });

    return { success: true, photoURL, error: null };
  } catch (error) {
    console.error('Error uploading profile picture:', error);
    return { success: false, photoURL: null, error };
  }
}

/**
 * Add or update address
 */
export async function saveAddress(userId: string, address: Address, addressIndex?: number) {
  try {
    const userRef = doc(db, 'users', userId);
    const userSnap = await getDoc(userRef);
    
    if (!userSnap.exists()) {
      throw new Error('User not found');
    }

    const userData = userSnap.data();
    const addresses = userData.addresses || [];

    if (addressIndex !== undefined && addressIndex >= 0) {
      // Update existing address
      addresses[addressIndex] = address;
    } else {
      // Add new address
      addresses.push(address);
    }

    await updateDoc(userRef, {
      addresses,
      updated_at: new Date().toISOString(),
    });

    return { success: true, addresses, error: null };
  } catch (error) {
    console.error('Error saving address:', error);
    return { success: false, addresses: null, error };
  }
}

/**
 * Delete address
 */
export async function deleteAddress(userId: string, addressIndex: number) {
  try {
    const userRef = doc(db, 'users', userId);
    const userSnap = await getDoc(userRef);
    
    if (!userSnap.exists()) {
      throw new Error('User not found');
    }

    const userData = userSnap.data();
    const addresses = userData.addresses || [];
    addresses.splice(addressIndex, 1);

    await updateDoc(userRef, {
      addresses,
      updated_at: new Date().toISOString(),
    });

    return { success: true, addresses, error: null };
  } catch (error) {
    console.error('Error deleting address:', error);
    return { success: false, addresses: null, error };
  }
}

/**
 * Get user's recent orders
 */
export async function getUserOrders(userId: string, limitCount = 5) {
  try {
    const ordersRef = collection(db, 'orders');
    const q = query(
      ordersRef,
      where('user_id', '==', userId),
      orderBy('created_at', 'desc'),
      limit(limitCount)
    );
    
    const querySnapshot = await getDocs(q);
    const orders: Order[] = [];
    
    querySnapshot.forEach((doc) => {
      const data = doc.data();
      orders.push({ id: doc.id, ...data } as Order);
    });

    return { success: true, orders, error: null };
  } catch (error) {
    console.error('Error fetching orders:', error);
    return { success: false, orders: [], error };
  }
}

/**
 * Get full user profile
 */
export async function getUserProfile(userId: string): Promise<UserProfile | null> {
  try {
    const userRef = doc(db, 'users', userId);
    const userSnap = await getDoc(userRef);
    
    if (!userSnap.exists()) {
      return null;
    }

    return userSnap.data() as UserProfile;
  } catch (error) {
    console.error('Error fetching user profile:', error);
    return null;
  }
}
