import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { getRestaurantByOwner, getAllRestaurants, approveRestaurant, updateRestaurant } from "../firebase/restaurantService";
import { getMenuByRestaurant, addMenuItem, deleteMenuItem, toggleAvailability } from "../firebase/menuService";
import { watchOrdersByRestaurant, getAllOrders, updateOrderStatus } from "../firebase/orderService";

export default function Dashboard() {
  const { user } = useAuth();

  if (user.role === "restaurant") return <RestaurantDashboard user={user} />;
  if (user.role === "admin") return <AdminDashboard />;
  if (user.role === "delivery") return <DeliveryDashboard />;
  return null;
}

/* ---------------- Restaurant owner view ---------------- */
function RestaurantDashboard({ user }) {
  const [restaurant, setRestaurant] = useState(null);
  const [menu, setMenu] = useState([]);
  const [orders, setOrders] = useState([]);
  const [newItem, setNewItem] = useState({ name: "", price: "", category: "", isVeg: true });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let unsubscribeOrders = () => {};
    getRestaurantByOwner(user.uid).then(async (r) => {
      setRestaurant(r);
      console.log("DASHBOARD restaurant ID:", r?.id);
      if (r) {
        const m = await getMenuByRestaurant(r.id);
        setMenu(m);
        unsubscribeOrders = watchOrdersByRestaurant(r.id, setOrders);
      }
      setLoading(false);
    });
    return () => unsubscribeOrders();
  }, [user.uid]);

  async function handleAddItem(e) {
    e.preventDefault();
    if (!newItem.name || !newItem.price || !newItem.category) return;
    const id = await addMenuItem(restaurant.id, newItem);
    setMenu((prev) => [...prev, { id, ...newItem, price: Number(newItem.price), isAvailable: true }]);
    setNewItem({ name: "", price: "", category: "", isVeg: true });
  }

  async function handleDeleteItem(id) {
    await deleteMenuItem(id);
    setMenu((prev) => prev.filter((i) => i.id !== id));
  }

  async function handleToggleAvailability(id, current) {
    await toggleAvailability(id, !current);
    setMenu((prev) => prev.map((i) => (i.id === id ? { ...i, isAvailable: !current } : i)));
  }

  async function handleAdvanceOrder(order) {
    const flow = ["placed", "accepted", "preparing", "out_for_delivery", "delivered"];
    const next = flow[flow.indexOf(order.status) + 1];
    if (!next) return;
    await updateOrderStatus(order.id, next);
  }

  async function handleToggleOpen() {
    await updateRestaurant(restaurant.id, { isOpen: !restaurant.isOpen });
    setRestaurant((r) => ({ ...r, isOpen: !r.isOpen }));
  }

  if (loading) return <p className="text-text-muted text-center py-20">Loading…</p>;
  if (!restaurant) return <p className="text-text-muted text-center py-20">No restaurant found for this account.</p>;

  return (
    <div className="max-w-4xl mx-auto px-6 py-10">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="font-display text-2xl font-semibold">{restaurant.name}</h1>
          <p className="text-text-muted text-sm mt-1">
            {restaurant.isApproved ? "Approved" : "Pending admin approval"}
          </p>
        </div>
        <button
          onClick={handleToggleOpen}
          className={`px-4 py-2 rounded-full text-sm transition-colors ${
            restaurant.isOpen ? "bg-veg/20 text-veg" : "bg-nonveg/20 text-nonveg"
          }`}
        >
          {restaurant.isOpen ? "Open" : "Closed"}
        </button>
      </div>

      <section className="mb-10">
        <h2 className="font-display text-xl font-semibold mb-4 text-gold">Incoming orders</h2>
        {orders.length === 0 ? (
          <p className="text-text-muted text-sm">No orders yet.</p>
        ) : (
          <div className="space-y-3">
            {orders.map((order) => (
              <div key={order.id} className="glass rounded-xl p-4 flex items-center justify-between">
                <div>
                  <p className="font-mono text-xs text-text-muted">#{order.id.slice(0, 8).toUpperCase()}</p>
                  <p className="text-sm mt-1">{order.items.length} items · ₹{order.totalAmount}</p>
                  <p className="text-xs font-mono text-accent mt-1 capitalize">{order.status.replace(/_/g, " ")}</p>
                </div>
                {order.status !== "delivered" && order.status !== "cancelled" && (
                  <button
                    onClick={() => handleAdvanceOrder(order)}
                    className="px-4 py-2 rounded-full bg-accent hover:bg-accent-hover transition-colors text-sm"
                  >
                    Mark next step
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </section>

      <section>
        <h2 className="font-display text-xl font-semibold mb-4 text-gold">Menu</h2>
        <form onSubmit={handleAddItem} className="glass rounded-xl p-4 flex flex-wrap gap-3 mb-4">
          <input
            type="text"
            placeholder="Item name"
            value={newItem.name}
            onChange={(e) => setNewItem({ ...newItem, name: e.target.value })}
            className="flex-1 min-w-[140px] px-3 py-2 rounded-lg bg-surface-raised border border-border focus:border-accent outline-none placeholder:text-text-muted text-sm"
          />
          <input
            type="number"
            placeholder="Price"
            value={newItem.price}
            onChange={(e) => setNewItem({ ...newItem, price: e.target.value })}
            className="w-24 px-3 py-2 rounded-lg bg-surface-raised border border-border focus:border-accent outline-none placeholder:text-text-muted text-sm"
          />
          <input
            type="text"
            placeholder="Category"
            value={newItem.category}
            onChange={(e) => setNewItem({ ...newItem, category: e.target.value })}
            className="w-32 px-3 py-2 rounded-lg bg-surface-raised border border-border focus:border-accent outline-none placeholder:text-text-muted text-sm"
          />
          <button
            type="button"
            onClick={() => setNewItem({ ...newItem, isVeg: !newItem.isVeg })}
            className={`px-3 py-2 rounded-lg text-xs font-mono ${
              newItem.isVeg ? "bg-veg/20 text-veg" : "bg-nonveg/20 text-nonveg"
            }`}
          >
            {newItem.isVeg ? "Veg" : "Non-veg"}
          </button>
          <button type="submit" className="px-4 py-2 rounded-lg bg-accent hover:bg-accent-hover transition-colors text-sm">
            Add item
          </button>
        </form>

        <div className="space-y-2">
          {menu.map((item) => (
            <div key={item.id} className="glass rounded-xl p-3 flex items-center justify-between">
              <div>
                <p className="text-sm font-medium">{item.name}</p>
                <p className="text-xs font-mono text-text-muted">₹{item.price} · {item.category}</p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleToggleAvailability(item.id, item.isAvailable)}
                  className={`px-3 py-1.5 rounded-full text-xs ${
                    item.isAvailable ? "bg-veg/20 text-veg" : "bg-surface-raised text-text-muted"
                  }`}
                >
                  {item.isAvailable ? "Available" : "Sold out"}
                </button>
                <button
                  onClick={() => handleDeleteItem(item.id)}
                  className="text-nonveg text-xs hover:underline"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

/* ---------------- Admin view ---------------- */
function AdminDashboard() {
  const [restaurants, setRestaurants] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([getAllRestaurants(), getAllOrders()]).then(([r, o]) => {
      setRestaurants(r);
      setOrders(o);
      setLoading(false);
    });
  }, []);

  async function handleApprove(id) {
    await approveRestaurant(id);
    setRestaurants((prev) => prev.map((r) => (r.id === id ? { ...r, isApproved: true } : r)));
  }

  if (loading) return <p className="text-text-muted text-center py-20">Loading…</p>;

  return (
    <div className="max-w-4xl mx-auto px-6 py-10">
      <h1 className="font-display text-2xl font-semibold mb-8">Admin overview</h1>

      <section className="mb-10">
        <h2 className="font-display text-xl font-semibold mb-4 text-gold">Restaurants</h2>
        <div className="space-y-3">
          {restaurants.map((r) => (
            <div key={r.id} className="glass rounded-xl p-4 flex items-center justify-between">
              <div>
                <p className="font-medium">{r.name}</p>
                <p className="text-xs font-mono text-text-muted mt-1">
                  {r.isApproved ? "Approved" : "Pending approval"}
                </p>
              </div>
              {!r.isApproved && (
                <button
                  onClick={() => handleApprove(r.id)}
                  className="px-4 py-2 rounded-full bg-accent hover:bg-accent-hover transition-colors text-sm"
                >
                  Approve
                </button>
              )}
            </div>
          ))}
        </div>
      </section>

      <section>
        <h2 className="font-display text-xl font-semibold mb-4 text-gold">All orders</h2>
        <div className="space-y-2">
          {orders.map((o) => (
            <div key={o.id} className="glass rounded-xl p-3 flex justify-between text-sm">
              <span className="font-mono text-text-muted">#{o.id.slice(0, 8).toUpperCase()}</span>
              <span>₹{o.totalAmount}</span>
              <span className="capitalize text-accent">{o.status.replace(/_/g, " ")}</span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

/* ---------------- Delivery agent view ---------------- */
function DeliveryDashboard() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getAllOrders().then((all) => {
      setOrders(all.filter((o) => o.status === "out_for_delivery" || o.status === "preparing"));
      setLoading(false);
    });
  }, []);

  async function handleDeliver(order) {
    await updateOrderStatus(order.id, "delivered");
    setOrders((prev) => prev.filter((o) => o.id !== order.id));
  }

  if (loading) return <p className="text-text-muted text-center py-20">Loading…</p>;

  return (
    <div className="max-w-2xl mx-auto px-6 py-10">
      <h1 className="font-display text-2xl font-semibold mb-6">Deliveries</h1>
      {orders.length === 0 ? (
        <p className="text-text-muted text-sm">No active deliveries right now.</p>
      ) : (
        <div className="space-y-3">
          {orders.map((order) => (
            <div key={order.id} className="glass rounded-xl p-4 flex items-center justify-between">
              <div>
                <p className="font-mono text-xs text-text-muted">#{order.id.slice(0, 8).toUpperCase()}</p>
                <p className="text-sm mt-1">
                  {order.deliveryAddress?.street}, {order.deliveryAddress?.city}
                </p>
                <p className="text-xs font-mono text-accent mt-1 capitalize">{order.status.replace(/_/g, " ")}</p>
              </div>
              {order.status === "out_for_delivery" && (
                <button
                  onClick={() => handleDeliver(order)}
                  className="px-4 py-2 rounded-full bg-accent hover:bg-accent-hover transition-colors text-sm"
                >
                  Mark delivered
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}