import { useState } from "react";
import { processDemoPayment } from "../firebase/orderService";

/**
 * Simulated card payment UI. No real payment processing —
 * accepts any 12+ digit number and resolves after a short delay.
 */
export default function MockPaymentForm({ amount, onSuccess, onCancel }) {
  const [cardNumber, setCardNumber] = useState("");
  const [expiry, setExpiry] = useState("");
  const [cvv, setCvv] = useState("");
  const [name, setName] = useState("");
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setProcessing(true);
    try {
      const result = await processDemoPayment({ cardNumber, expiry, cvv, amount });
      onSuccess(result);
    } catch (err) {
      setError(err.message);
    } finally {
      setProcessing(false);
    }
  }

  return (
    <div className="glass rounded-2xl p-6 max-w-md w-full">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-display text-lg font-semibold">Payment</h3>
        <span className="text-xs font-mono px-2 py-1 rounded-full bg-gold/20 text-gold">DEMO MODE</span>
      </div>
      <p className="text-text-muted text-sm mb-4">
        This is a simulated payment screen — no real card details are processed. Enter any values.
      </p>

      <form onSubmit={handleSubmit} className="space-y-3">
        <input
          type="text"
          placeholder="Cardholder name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
          className="w-full px-4 py-2.5 rounded-lg bg-surface-raised border border-border focus:border-accent outline-none text-text placeholder:text-text-muted"
        />
        <input
          type="text"
          placeholder="Card number"
          value={cardNumber}
          onChange={(e) => setCardNumber(e.target.value)}
          required
          maxLength={19}
          className="w-full px-4 py-2.5 rounded-lg bg-surface-raised border border-border focus:border-accent outline-none text-text placeholder:text-text-muted font-mono"
        />
        <div className="flex gap-3">
          <input
            type="text"
            placeholder="MM/YY"
            value={expiry}
            onChange={(e) => setExpiry(e.target.value)}
            required
            maxLength={5}
            className="w-1/2 px-4 py-2.5 rounded-lg bg-surface-raised border border-border focus:border-accent outline-none text-text placeholder:text-text-muted font-mono"
          />
          <input
            type="text"
            placeholder="CVV"
            value={cvv}
            onChange={(e) => setCvv(e.target.value)}
            required
            maxLength={3}
            className="w-1/2 px-4 py-2.5 rounded-lg bg-surface-raised border border-border focus:border-accent outline-none text-text placeholder:text-text-muted font-mono"
          />
        </div>

        {error && <p className="text-nonveg text-sm">{error}</p>}

        <div className="flex gap-3 pt-2">
          <button
            type="button"
            onClick={onCancel}
            className="flex-1 py-2.5 rounded-lg bg-surface-raised hover:bg-border transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={processing}
            className="flex-1 py-2.5 rounded-lg bg-accent hover:bg-accent-hover disabled:opacity-60 transition-colors font-medium"
          >
            {processing ? "Processing…" : `Pay ₹${amount}`}
          </button>
        </div>
      </form>
    </div>
  );
}