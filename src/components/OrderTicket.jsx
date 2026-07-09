const STEPS = [
  { key: "placed", label: "Order placed" },
  { key: "accepted", label: "Accepted" },
  { key: "preparing", label: "Preparing" },
  { key: "out_for_delivery", label: "Out for delivery" },
  { key: "delivered", label: "Delivered" },
];

export default function OrderTicket({ order }) {
  const currentIndex = STEPS.findIndex((s) => s.key === order.status);
  const isCancelled = order.status === "cancelled";

  return (
    <div className="glass rounded-2xl p-6 relative ticket-edge">
      <div className="flex items-start justify-between mb-4">
        <div>
          <p className="text-xs font-mono text-text-muted">ORDER #{order.id.slice(0, 8).toUpperCase()}</p>
          <h3 className="font-display text-lg font-semibold mt-1">{order.restaurantName || "Restaurant"}</h3>
          <p className="text-sm text-text-muted mt-0.5">
            {order.items.length} item{order.items.length > 1 ? "s" : ""} · ₹{order.totalAmount}
          </p>
        </div>
        {isCancelled ? (
          <span className="text-xs font-mono px-2 py-1 rounded-full bg-nonveg/20 text-nonveg">CANCELLED</span>
        ) : (
          <span className="text-xs font-mono px-2 py-1 rounded-full bg-veg/20 text-veg">
            {order.paymentStatus === "paid" ? "PAID" : "COD"}
          </span>
        )}
      </div>

      {!isCancelled && (
        <div className="flex items-center justify-between mt-6">
          {STEPS.map((step, i) => (
            <div key={step.key} className="flex-1 flex flex-col items-center relative">
              {i > 0 && (
                <div
                  className={`absolute top-2 right-1/2 w-full h-0.5 -z-10 ${i <= currentIndex ? "bg-accent" : "bg-border"
                    }`}
                />
              )}
              <div
                className={`w-4 h-4 rounded-full border-2 ${i <= currentIndex ? "bg-accent border-accent" : "bg-surface border-border"
                  }`}
              />
              <p
                className={`text-[10px] font-mono mt-2 text-center leading-tight ${i <= currentIndex ? "text-text" : "text-text-muted"
                  }`}
              >
                {step.label}
              </p>
            </div>
          ))}
        </div>
      )}

      <div className="mt-6 pt-4 border-t border-dashed border-border space-y-1">
        {order.items.map((item) => (
          <div key={item.menuItem} className="flex justify-between text-sm font-mono text-text-muted">
            <span>
              {item.quantity} × {item.name}
            </span>
            <span>₹{item.price * item.quantity}</span>
          </div>
        ))}
      </div>
    </div>
  );
}