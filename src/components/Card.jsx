import TiltCard from "./TiltCard";

export function RestaurantCard({ restaurant, onClick }) {
  return (
    <TiltCard className="rounded-2xl">
      <button
        onClick={onClick}
        className="text-left glass rounded-2xl overflow-hidden w-full group"
      >
        <div className="h-36 bg-surface-raised bg-gradient-to-br from-accent/20 to-gold/10 flex items-center justify-center">
          {restaurant.coverImage ? (
            <img src={restaurant.coverImage} alt={restaurant.name} className="w-full h-full object-cover" />
          ) : (
            <span className="font-display text-2xl text-text-muted">{restaurant.name[0]}</span>
          )}
        </div>
        <div className="p-4">
          <h3 className="font-display text-lg font-semibold text-text group-hover:text-accent transition-colors">
            {restaurant.name}
          </h3>
          <p className="text-text-muted text-sm mt-1">{(restaurant.cuisine || []).join(", ")}</p>
          <div className="flex items-center justify-between mt-3 text-xs font-mono text-text-muted">
            <span>★ {restaurant.rating?.toFixed(1) || "New"}</span>
            <span>{restaurant.estimatedDeliveryTime || 30} min</span>
          </div>
        </div>
      </button>
    </TiltCard>
  );
}

export function MenuItemCard({ item, onAdd }) {
  return (
    <div className="glass rounded-xl p-4 flex items-center justify-between gap-4">
      <div className="flex items-start gap-3">
        <span
          className={`mt-1 w-3 h-3 rounded-sm border flex-shrink-0 ${
            item.isVeg ? "border-veg" : "border-nonveg"
          }`}
        >
          <span
            className={`block w-1.5 h-1.5 m-auto mt-0.5 rounded-full ${
              item.isVeg ? "bg-veg" : "bg-nonveg"
            }`}
          />
        </span>
        <div>
          <h4 className="font-body font-medium text-text">{item.name}</h4>
          {item.description && (
            <p className="text-text-muted text-xs mt-0.5 max-w-xs">{item.description}</p>
          )}
          <p className="font-mono text-sm text-gold mt-1">₹{item.price}</p>
        </div>
      </div>
      <button
        onClick={() => onAdd(item)}
        disabled={!item.isAvailable}
        className="px-3 py-1.5 rounded-full bg-accent hover:bg-accent-hover disabled:bg-surface-raised disabled:text-text-muted disabled:cursor-not-allowed transition-colors text-sm flex-shrink-0"
      >
        {item.isAvailable ? "Add" : "Sold out"}
      </button>
    </div>
  );
}