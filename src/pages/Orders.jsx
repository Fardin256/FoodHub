import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { watchOrdersByCustomer } from "../firebase/orderService";
import OrderTicket from "../components/OrderTicket";

export default function Orders() {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    const unsubscribe = watchOrdersByCustomer(user.uid, (data) => {
      setOrders(data);
      setLoading(false);
    });
    return unsubscribe;
  }, [user]);

  return (
    <div className="max-w-2xl mx-auto px-6 py-10">
      <h1 className="font-display text-2xl font-semibold mb-6">Your orders</h1>

      {loading ? (
        <p className="text-text-muted">Loading…</p>
      ) : orders.length === 0 ? (
        <p className="text-text-muted">No orders yet.</p>
      ) : (
        <div className="space-y-6">
          {orders.map((order) => (
            <OrderTicket key={order.id} order={order} />
          ))}
        </div>
      )}
    </div>
  );
}