// src/services/newsletterService.js
import {
  collection,
  query,
  where,
  getDocs,
  setDoc,
  updateDoc,
  doc,
} from "firebase/firestore";
import { db } from "../lib/firebase";
import { v4 as uuidv4 } from "uuid";

export const newsletterService = {
  // Subscribe a new email
  async subscribe(email: string, name = "") { // Added type annotation for email
    try {
      // Check if already subscribed
      const q = query(
        collection(db, "newsletter_subscribers"),
        where("email", "==", email),
      );
      const querySnapshot = await getDocs(q);

      if (!querySnapshot.empty) {
        const existing = querySnapshot.docs[0].data();
        if (existing.status === "active") {
          return { success: false, message: "Email already subscribed" };
        } else if (existing.status === "pending") {
          return {
            success: false,
            message: "Please check your email to confirm subscription",
          };
        }
      }

      // Generate unsubscribe token
      const unsubscribeToken = uuidv4();
      const docId = uuidv4();

      // Insert new subscriber
      await setDoc(doc(db, "newsletter_subscribers", docId), {
        email,
        name,
        status: "pending",
        unsubscribe_token: unsubscribeToken,
        created_at: new Date().toISOString(),
      });

      // Send confirmation email via Resend
      await this.sendConfirmationEmail(email, unsubscribeToken);

      return { success: true }; // Modified return value
    } catch (error: any) { // Added type annotation for error
      console.error("Error subscribing to newsletter:", error); // Modified error message
      return { success: false, message: error.message };
    }
  },

  // Send confirmation email
  async sendConfirmationEmail(email: string, token: string) { // Added type annotations for email and token
    // You'll need to set up a serverless function for this
    // For now, log it
    if (import.meta.env.DEV) {
      console.log(`Confirmation email sent to ${email} with token: ${token}`);
    }

    // In production, call your API endpoint:
    // await fetch('/api/newsletter/confirm', {
    //   method: 'POST',
    //   headers: { 'Content-Type': 'application/json' },
    //   body: JSON.stringify({ email, token })
    // })
  },

  // Confirm subscription
  async confirmSubscription(token: string) {
    try {
      const q = query(
        collection(db, "newsletter_subscribers"),
        where("unsubscribe_token", "==", token),
        where("status", "==", "pending"),
      );
      const querySnapshot = await getDocs(q);

      if (querySnapshot.empty) {
        return { success: false, message: "Invalid or expired token" };
      }

      const docRef = querySnapshot.docs[0].ref;
      await updateDoc(docRef, {
        status: "active",
        confirmed_at: new Date().toISOString(),
      });

      return { success: true, data: querySnapshot.docs[0].data() };
    } catch (error: any) {
      console.error("Confirmation error:", error);
      return { success: false, message: error.message };
    }
  },

  // Unsubscribe
  async unsubscribe(token: string) {
    try {
      const q = query(
        collection(db, "newsletter_subscribers"),
        where("unsubscribe_token", "==", token),
      );
      const querySnapshot = await getDocs(q);

      if (querySnapshot.empty) {
        return { success: false, message: "Invalid token" };
      }

      const docRef = querySnapshot.docs[0].ref;
      await updateDoc(docRef, { status: "unsubscribed" });

      return { success: true, data: querySnapshot.docs[0].data() };
    } catch (error: any) {
      console.error("Unsubscribe error:", error);
      return { success: false, message: error.message };
    }
  },
};
