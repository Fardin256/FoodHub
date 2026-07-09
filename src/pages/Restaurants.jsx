import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { getApprovedRestaurants } from "../firebase/restaurantService";
import { RestaurantCard } from "../components/Card";

export default function Restaurants() {
  const [restaurants, setRestaurants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [searchParams, setSearchParams] = useSearchParams();
  const cuisineFilter = searchParams.get("cuisine");
  const navigate = useNavigate();

  useEffect(() => {
    getApprovedRestaurants()
      .then(setRestaurants)
      .finally(() => setLoading(false));
  }, []);

  const filtered = restaurants.filter((r) => {
    const matchesSearch = r.name.toLowerCase().includes(search.toLowerCase());
    const matchesCuisine = !cuisineFilter || (r.cuisine || []).some(
      (c) => c.toLowerCase() === cuisineFilter.toLowerCase()
    );
    return matchesSearch && matchesCuisine;
  });

  return (
    <div className="max-w-6xl mx-auto px-6 py-10">
      <h1 className="font-display text-3xl font-semibold mb-6">Restaurants near you</h1>

      <div className="flex flex-wrap items-center gap-3 mb-8">
        <input
          type="text"
          placeholder="Search restaurants…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full max-w-md px-4 py-2.5 rounded-lg bg-surface-raised border border-border focus:border-accent outline-none placeholder:text-text-muted"
        />
        {cuisineFilter && (
          <button
            onClick={() => setSearchParams({})}
            className="px-3 py-1.5 rounded-full bg-accent/20 text-accent text-sm flex items-center gap-2"
          >
            {cuisineFilter} ✕
          </button>
        )}
      </div>

      {loading ? (
        <p className="text-text-muted">Loading restaurants…</p>
      ) : filtered.length === 0 ? (
        <p className="text-text-muted">No restaurants found.</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((r) => (
            <RestaurantCard key={r.id} restaurant={r} onClick={() => navigate(`/restaurants/${r.id}`)} />
          ))}
        </div>
      )}
    </div>
  );
}