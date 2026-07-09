import {
  collection,
  doc,
  addDoc,
  updateDoc,
  deleteDoc,
  getDocs,
  query,
  where,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "./config";

const menuItemsRef = collection(db, "menuItems");

export async function addMenuItem(restaurantId, data) {
  const docRef = await addDoc(menuItemsRef, {
    restaurant: restaurantId,
    name: data.name,
    description: data.description || "",
    price: Number(data.price),
    image: data.image || "",
    category: data.category,
    isVeg: !!data.isVeg,
    isAvailable: true,
    tags: data.tags || [],
    createdAt: serverTimestamp(),
  });
  return docRef.id;
}

export async function getMenuByRestaurant(restaurantId) {
  const q = query(menuItemsRef, where("restaurant", "==", restaurantId));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

export async function updateMenuItem(id, data) {
  await updateDoc(doc(db, "menuItems", id), data);
}

export async function deleteMenuItem(id) {
  await deleteDoc(doc(db, "menuItems", id));
}

export async function toggleAvailability(id, isAvailable) {
  await updateDoc(doc(db, "menuItems", id), { isAvailable });
}