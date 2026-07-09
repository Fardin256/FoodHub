import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import { placeOrder, markOrderPaid } from "../firebase/orderService";
import MockPaymentForm from "../components/MockPaymentForm";

const DELIVERY_FEE = 40;

export default function Checkout() {
  const { items, restaurantId, restaurantName, itemsTotal, clearCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [address, setAddress] = useState({ street: "", city: "", state: "", zip: "" });
  const [paymentMethod, setPaymentMethod] = useState("cod");
  const [showPayment, setShowPayment] = useState(false);
  const [placing, setPlacing] = useState(false);
  const [error, setError] = useState("");

  const total = itemsTotal + DELIVERY_FEE;

  async function finalizeOrder(paymentResult) {
    setPlacing(true);
    setError("");
    try {
      const orderItems = items.map((i) => ({
        menuItem: i.menuItemId,
        name: i.name,
        price: i.price,
        quantity: i.quantity,
      }));

      const orderId = await placeOrder({
        customerId: user.uid,
        restaurantId,
        restaurantName,
        items: orderItems,
        deliveryAddress: address,
        itemsTotal,
        deliveryFee: DELIVERY_FEE,
        paymentMethod,
      });

      if (paymentResult) {
        await markOrderPaid(orderId, paymentResult.transactionId);
      }

      clearCart();
      navigate(`/orders`);
    } catch (err) {
      setError(err.message);
    } finally {
      setPlacing(false);
    }
  }

  function handlePlaceOrder(e) {
    e.preventDefault();
    if (!address.street || !address.city || !address.zip) {
      setError("Please fill in your delivery address.");
      return;
    }
    if (paymentMethod === "online") {
      setShowPayment(true);
    } else {
      finalizeOrder(null);
    }
  }

  if (showPayment) {
    return (
      <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center px-6">
        <MockPaymentForm
          amount={total}
          onSuccess={finalizeOrder}
          onCancel={() => setShowPayment(false)}
        />
      </div>
    );
  }

  return (
    <div className="max-w-xl mx-auto px-6 py-10">
      <h1 className="font-display text-2xl font-semibold mb-6">Checkout</h1>

      <form onSubmit={handlePlaceOrder} className="space-y-3">
        <h2 className="font-body font-medium text-text-muted text-sm uppercase tracking-wide">
          Delivery address
        </h2>
        <input
          type="text"
          placeholder="Street address"
          required
          value={address.street}
          onChange={(e) => setAddress({ ...address, street: e.target.value })}
          className="w-full px-4 py-2.5 rounded-lg bg-surface-raised border border-border focus:border-accent outline-none placeholder:text-text-muted"
        />
        <div className="flex gap-3">
          <input
            type="text"
            placeholder="City"
            required
            value={address.city}
            onChange={(e) => setAddress({ ...address, city: e.target.value })}
            className="w-1/2 px-4 py-2.5 rounded-lg bg-surface-raised border border-border focus:border-accent outline-none placeholder:text-text-muted"
          />
          <input
            type="text"
            placeholder="ZIP code"
            required
            value={address.zip}
            onChange={(e) => setAddress({ ...address, zip: e.target.value })}
            className="w-1/2 px-4 py-2.5 rounded-lg bg-surface-raised border border-border focus:border-accent outline-none placeholder:text-text-muted"
          />
        </div>

        <h2 className="font-body font-medium text-text-muted text-sm uppercase tracking-wide pt-4">
          Payment method
        </h2>
        <div className="flex gap-3">
          {["cod", "online"].map((m) => (
            <button
              type="button"
              key={m}
              onClick={() => setPaymentMethod(m)}
              className={`flex-1 py-2.5 rounded-lg text-sm transition-colors ${paymentMethod === m ? "bg-accent text-text" : "bg-surface-raised text-text-muted"
                }`}
            >
              {m === "cod" ? "Cash on delivery" : "Pay online (demo)"}
            </button>
          ))}
        </div>

        <div className="glass rounded-xl p-4 mt-6 space-y-1 font-mono text-sm">
          <div className="flex justify-between text-text-muted">
            <span>Subtotal</span>
            <span>₹{itemsTotal}</span>
          </div>
          <div className="flex justify-between text-text-muted">
            <span>Delivery fee</span>
            <span>₹{DELIVERY_FEE}</span>
          </div>
          <div className="flex justify-between text-lg pt-2 border-t border-border mt-2">
            <span>Total</span>
            <span>₹{total}</span>
          </div>
        </div>

        {error && <p className="text-nonveg text-sm">{error}</p>}

        <button
          type="submit"
          disabled={placing}
          className="w-full py-2.5 rounded-lg bg-accent hover:bg-accent-hover disabled:opacity-60 transition-colors font-medium mt-4"
        >
          {placing ? "Placing order…" : paymentMethod === "online" ? "Continue to payment" : "Place order"}
        </button>
      </form>
    </div>
  );
}