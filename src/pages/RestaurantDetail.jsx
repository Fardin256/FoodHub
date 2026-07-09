import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getRestaurant } from "../firebase/restaurantService";
import { getMenuByRestaurant } from "../firebase/menuService";
import { MenuItemCard } from "../components/Card";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";

export default function RestaurantDetail() {
  const { id } = useParams();
  const [restaurant, setRestaurant] = useState(null);
  const [menu, setMenu] = useState([]);
  const [loading, setLoading] = useState(true);
  const { addItem } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    Promise.all([getRestaurant(id), getMenuByRestaurant(id)]).then(([r, m]) => {
      setRestaurant(r);
      setMenu(m);
      setLoading(false);
    });
  }, [id]);

  function handleAdd(item) {
    if (!user) {
      navigate("/login");
      return;
    }
    addItem(item, id, restaurant.name);
  }

  if (loading) return <p className="text-text-muted text-center py-20">Loading…</p>;
  if (!restaurant) return <p className="text-text-muted text-center py-20">Restaurant not found.</p>;

  const grouped = menu.reduce((acc, item) => {
    (acc[item.category] = acc[item.category] || []).push(item);
    return acc;
  }, {});

  return (
    <div className="max-w-4xl mx-auto px-6 py-10">
      <div className="glass rounded-2xl p-6 mb-8">
        <h1 className="font-display text-3xl font-semibold">{restaurant.name}</h1>
        <p className="text-text-muted mt-1">{(restaurant.cuisine || []).join(", ")}</p>
        <div className="flex gap-4 mt-3 text-sm font-mono text-text-muted">
          <span>★ {restaurant.rating?.toFixed(1) || "New"}</span>
          <span>{restaurant.estimatedDeliveryTime} min delivery</span>
          <span>Min order ₹{restaurant.minOrderAmount}</span>
        </div>
      </div>

      {Object.entries(grouped).map(([category, items]) => (
        <div key={category} className="mb-8">
          <h2 className="font-display text-xl font-semibold mb-3 text-gold">{category}</h2>
          <div className="space-y-3">
            {items.map((item) => (
              <MenuItemCard key={item.id} item={item} onAdd={handleAdd} />
            ))}
          </div>
        </div>
      ))}

      {menu.length === 0 && <p className="text-text-muted">This restaurant hasn't added a menu yet.</p>}
    </div>
  );
}