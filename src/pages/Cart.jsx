import { Link, useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext";

export default function Cart() {
  const { items, restaurantName, updateQuantity, removeItem, itemsTotal, clearCart } = useCart();
  const navigate = useNavigate();

  if (items.length === 0) {
    return (
      <div className="max-w-2xl mx-auto px-6 py-20 text-center">
        <h1 className="font-display text-2xl font-semibold mb-2">Your cart is empty</h1>
        <p className="text-text-muted mb-6">Add some food to get started.</p>
        <Link to="/restaurants" className="px-6 py-2.5 rounded-full bg-accent hover:bg-accent-hover transition-colors">
          Browse restaurants
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-6 py-10">
      <h1 className="font-display text-2xl font-semibold mb-1">Your cart</h1>
      <p className="text-text-muted text-sm mb-6">from {restaurantName}</p>

      <div className="space-y-3">
        {items.map((item) => (
          <div key={item.menuItemId} className="glass rounded-xl p-4 flex items-center justify-between">
            <div>
              <p className="font-body font-medium">{item.name}</p>
              <p className="font-mono text-sm text-gold">₹{item.price}</p>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={() => updateQuantity(item.menuItemId, item.quantity - 1)}
                className="w-7 h-7 rounded-full bg-surface-raised hover:bg-border transition-colors"
              >
                −
              </button>
              <span className="font-mono w-4 text-center">{item.quantity}</span>
              <button
                onClick={() => updateQuantity(item.menuItemId, item.quantity + 1)}
                className="w-7 h-7 rounded-full bg-surface-raised hover:bg-border transition-colors"
              >
                +
              </button>
              <button
                onClick={() => removeItem(item.menuItemId)}
                className="text-nonveg text-xs ml-2 hover:underline"
              >
                Remove
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className="glass rounded-xl p-4 mt-6 flex justify-between items-center font-mono">
        <span className="text-text-muted">Subtotal</span>
        <span className="text-lg">₹{itemsTotal}</span>
      </div>

      <div className="flex gap-3 mt-6">
        <button
          onClick={clearCart}
          className="flex-1 py-2.5 rounded-lg bg-surface-raised hover:bg-border transition-colors"
        >
          Clear cart
        </button>
        <button
          onClick={() => navigate("/checkout")}
          className="flex-1 py-2.5 rounded-lg bg-accent hover:bg-accent-hover transition-colors font-medium"
        >
          Checkout
        </button>
      </div>
    </div>
  );
}