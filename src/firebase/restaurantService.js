import {
  collection,
  doc,
  addDoc,
  updateDoc,
  getDoc,
  getDocs,
  query,
  where,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "./config";

const restaurantsRef = collection(db, "restaurants");

export async function createRestaurant(ownerUid, data) {
  const docRef = await addDoc(restaurantsRef, {
    owner: ownerUid,
    name: data.name,
    description: data.description || "",
    cuisine: data.cuisine || [],
    logo: data.logo || "",
    coverImage: data.coverImage || "",
    address: data.address || null,
    phone: data.phone || "",
    isApproved: false,
    isOpen: true,
    rating: 0,
    ratingCount: 0,
    minOrderAmount: data.minOrderAmount || 0,
    estimatedDeliveryTime: data.estimatedDeliveryTime || 30,
    createdAt: serverTimestamp(),
  });
  return docRef.id;
}

export async function getRestaurant(id) {
  const snap = await getDoc(doc(db, "restaurants", id));
  if (!snap.exists()) return null;
  return { id: snap.id, ...snap.data() };
}

export async function getRestaurantByOwner(ownerUid) {
  const q = query(restaurantsRef, where("owner", "==", ownerUid));
  const snap = await getDocs(q);
  if (snap.empty) return null;
  const d = snap.docs[0];
  return { id: d.id, ...d.data() };
}

/** Only approved + open restaurants show up for customers */
export async function getApprovedRestaurants() {
  const q = query(restaurantsRef, where("isApproved", "==", true));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

export async function getAllRestaurants() {
  const snap = await getDocs(restaurantsRef);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

export async function updateRestaurant(id, data) {
  await updateDoc(doc(db, "restaurants", id), data);
}

export async function approveRestaurant(id) {
  await updateDoc(doc(db, "restaurants", id), { isApproved: true });
}
export async function claimSeededRestaurant(name, newOwnerUid) {
  const q = query(restaurantsRef, where("name", "==", name));
  const snap = await getDocs(q);
  if (snap.empty) return null;

  const match = snap.docs.find((d) => (d.data().owner || "").startsWith("seed-owner-"));
  if (!match) return null;

  await updateDoc(doc(db, "restaurants", match.id), { owner: newOwnerUid });
  return match.id;
}