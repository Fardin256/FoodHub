import {
  collection,
  doc,
  addDoc,
  updateDoc,
  getDoc,
  getDocs,
  onSnapshot,
  query,
  where,
  orderBy,
  serverTimestamp,
  arrayUnion,
} from "firebase/firestore";
import { db } from "./config";

const ordersRef = collection(db, "orders");


export async function placeOrder({
  customerId,
  restaurantId,
  restaurantName,
  items,
  deliveryAddress,
  itemsTotal,
  deliveryFee = 40,
  paymentMethod = "cod",
}) {
  const totalAmount = itemsTotal + deliveryFee;
  const docRef = await addDoc(ordersRef, {
  customer: customerId,
  restaurant: restaurantId,
  restaurantName: restaurantName || "Restaurant",
  deliveryAgent: null,
    items,
    deliveryAddress,
    itemsTotal,
    deliveryFee,
    totalAmount,
    status: "placed",
    paymentMethod,
    paymentStatus: "pending",
    statusHistory: [{ status: "placed", timestamp: new Date().toISOString() }],
    createdAt: serverTimestamp(),
  });
  return docRef.id;
}

export function processDemoPayment({ cardNumber, expiry, cvv, amount }) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      const cleaned = cardNumber.replace(/\s/g, "");
      if (cleaned.length < 12) {
        reject(new Error("Invalid card number"));
        return;
      }
      resolve({
        success: true,
        transactionId: `DEMO-${Date.now()}`,
        amount,
      });
    }, 1500);
  });
}

export async function markOrderPaid(orderId, transactionId) {
  await updateDoc(doc(db, "orders", orderId), {
    paymentStatus: "paid",
    transactionId,
  });
}

export async function getOrder(id) {
  const snap = await getDoc(doc(db, "orders", id));
  if (!snap.exists()) return null;
  return { id: snap.id, ...snap.data() };
}

export async function getOrdersByCustomer(customerId) {
  const q = query(ordersRef, where("customer", "==", customerId), orderBy("createdAt", "desc"));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

export async function getOrdersByRestaurant(restaurantId) {
  const q = query(ordersRef, where("restaurant", "==", restaurantId), orderBy("createdAt", "desc"));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

export async function getAllOrders() {
  const q = query(ordersRef, orderBy("createdAt", "desc"));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

export function watchOrdersByCustomer(customerId, callback) {
  const q = query(ordersRef, where("customer", "==", customerId), orderBy("createdAt", "desc"));
  return onSnapshot(q, (snap) => {
    callback(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
  });
}

export function watchOrdersByRestaurant(restaurantId, callback) {
  const q = query(ordersRef, where("restaurant", "==", restaurantId), orderBy("createdAt", "desc"));
  return onSnapshot(q, (snap) => {
    callback(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
  });
}

export function watchOrder(orderId, callback) {
  return onSnapshot(doc(db, "orders", orderId), (snap) => {
    callback(snap.exists() ? { id: snap.id, ...snap.data() } : null);
  });
}
export async function updateOrderStatus(orderId, status) {
  await updateDoc(doc(db, "orders", orderId), {
    status,
    statusHistory: arrayUnion({ status, timestamp: new Date().toISOString() }),
  });
}

export async function cancelOrder(orderId) {
  await updateOrderStatus(orderId, "cancelled");
}