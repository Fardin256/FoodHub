import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  updateProfile,
} from "firebase/auth";
import { doc, setDoc, getDoc, serverTimestamp } from "firebase/firestore";
import { auth, db } from "./config";

/**
 * Register a new user with a role (customer, restaurant, delivery, admin)
 * Creates both the Firebase Auth user and their Firestore profile document.
 */
export async function signup({ name, email, password, phone, role = "customer" }) {
  const { user } = await createUserWithEmailAndPassword(auth, email, password);
  await updateProfile(user, { displayName: name });

  const profile = {
    uid: user.uid,
    name,
    email,
    phone,
    role,
    address: null,
    isAvailable: role === "delivery" ? true : null,
    restaurantId: null,
    createdAt: serverTimestamp(),
  };

  await setDoc(doc(db, "users", user.uid), profile);
  return profile;
}

export async function login(email, password) {
  const { user } = await signInWithEmailAndPassword(auth, email, password);
  return getUserProfile(user.uid);
}

export async function logout() {
  return signOut(auth);
}

export async function getUserProfile(uid) {
  const snap = await getDoc(doc(db, "users", uid));
  if (!snap.exists()) return null;
  return snap.data();
}

/**
 * Subscribes to auth state changes. Calls callback with { firebaseUser, profile } or null.
 * Returns the unsubscribe function.
 */
export function watchAuthState(callback) {
  return onAuthStateChanged(auth, async (firebaseUser) => {
    if (!firebaseUser) {
      callback(null);
      return;
    }
    const profile = await getUserProfile(firebaseUser.uid);
    callback({ firebaseUser, profile });
  });
}