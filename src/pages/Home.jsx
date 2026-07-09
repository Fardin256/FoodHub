import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { getApprovedRestaurants } from "../firebase/restaurantService";
import { RestaurantCard } from "../components/Card";
import TiltCard from "../components/TiltCard";
import Footer from "../components/Footer";

const STEPS = [
  { number: "01", title: "Browse", desc: "Explore menus from restaurants near you." },
  { number: "02", title: "Order", desc: "Add your favorites to cart and check out in seconds." },
  { number: "03", title: "Track", desc: "Watch your order move from kitchen to doorstep, live." },
];

const STATS = [
  { value: "500+", label: "Restaurants" },
  { value: "50k+", label: "Orders delivered" },
  { value: "30 min", label: "Avg. delivery time" },
  { value: "4.7★", label: "Average rating" },
];

const CUISINES = ["Pizza", "Biryani", "Chinese", "Desserts", "Burgers", "South Indian", "Healthy"];

const TRUST_POINTS = [
  { title: "Live order tracking", desc: "Know exactly where your food is, from kitchen to doorstep." },
  { title: "Verified restaurants", desc: "Every partner is reviewed before they go live on FoodHub." },
  { title: "Fast, reliable delivery", desc: "Average delivery time under 30 minutes." },
  { title: "Secure checkout", desc: "Pay on delivery or online, safely and simply." },
];

const TESTIMONIALS = [
  { name: "Ananya R.", text: "Ordering is fast and I always know exactly when my food will arrive.", rating: 5 },
  { name: "Rohan K.", text: "Great selection of local restaurants I didn't know existed nearby.", rating: 5 },
  { name: "Meera S.", text: "The live tracking actually works well — no more guessing games.", rating: 4 },
];

export default function Home() {
  const [restaurants, setRestaurants] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    getApprovedRestaurants()
      .then((data) => setRestaurants(data.slice(0, 4)))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      {/* Hero */}
      <section className="max-w-6xl mx-auto px-6 pt-20 pb-16 text-center">
        <h1 className="font-display text-5xl md:text-6xl font-semibold leading-tight animate-fade-up">
          Cravings, <span className="text-accent animate-float inline-block">sorted.</span>
        </h1>
        <p className="text-text-muted text-lg mt-4 max-w-xl mx-auto animate-fade-up delay-1">
          Order from the best local restaurants near you — tracked in real time,
          delivered fast.
        </p>
        <Link
          to="/restaurants"
          className="inline-block mt-8 px-8 py-3 rounded-full bg-accent hover:bg-accent-hover hover:scale-105 hover:shadow-lg hover:shadow-accent/30 transition-all font-medium animate-fade-up delay-2"
        >
          Browse restaurants
        </Link>
      </section>

      {/* Stats bar */}
      <section className="max-w-6xl mx-auto px-6 pb-16">
        <div className="glass rounded-2xl grid grid-cols-2 md:grid-cols-4 divide-x divide-border">
          {STATS.map((s) => (
            <div key={s.label} className="text-center py-6 px-2">
              <p className="font-display text-2xl md:text-3xl font-semibold text-gold">{s.value}</p>
              <p className="text-text-muted text-xs mt-1">{s.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Cuisine quick-filter chips */}
      <section className="max-w-6xl mx-auto px-6 pb-16">
        <h2 className="font-display text-xl font-semibold mb-4">What are you craving?</h2>
        <div className="flex flex-wrap gap-3">
          {CUISINES.map((c) => (
            <button
              key={c}
              onClick={() => navigate(`/restaurants?cuisine=${encodeURIComponent(c)}`)}
              className="px-4 py-2 rounded-full glass text-sm hover:bg-accent hover:text-text transition-colors"
            >
              {c}
            </button>
          ))}
        </div>
      </section>

      {/* Featured restaurants */}
      <section className="max-w-6xl mx-auto px-6 pb-20">
        <div className="flex items-center justify-between mb-6">
          <h2 className="font-display text-2xl font-semibold">Popular near you</h2>
          <Link to="/restaurants" className="text-accent text-sm hover:underline">
            See all →
          </Link>
        </div>

        {loading ? (
          <p className="text-text-muted text-sm">Loading restaurants…</p>
        ) : restaurants.length === 0 ? (
          <div className="glass rounded-2xl p-8 text-center">
            <p className="text-text-muted">
              No restaurants yet — be the first to{" "}
              <Link to="/login?mode=signup" className="text-accent hover:underline">
                partner with FoodHub
              </Link>
              .
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {restaurants.map((r) => (
              <RestaurantCard key={r.id} restaurant={r} onClick={() => navigate(`/restaurants/${r.id}`)} />
            ))}
          </div>
        )}
      </section>

      {/* Why FoodHub */}
      <section className="max-w-6xl mx-auto px-6 pb-20">
        <h2 className="font-display text-2xl font-semibold text-center mb-10">Why FoodHub</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {TRUST_POINTS.map((point, i) => (
            <motion.div
              key={point.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.4, delay: i * 0.08 }}
              className="glass rounded-2xl p-6"
            >
              <h3 className="font-display text-lg font-semibold text-accent">{point.title}</h3>
              <p className="text-text-muted text-sm mt-2">{point.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="max-w-6xl mx-auto px-6 pb-20">
        <h2 className="font-display text-2xl font-semibold text-center mb-10">How it works</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {STEPS.map((step, i) => (
            <motion.div
              key={step.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.4, delay: i * 0.1 }}
            >
              <TiltCard className="rounded-2xl block h-full" maxTilt={10}>
                <div className="glass rounded-2xl p-6 h-full">
                  <span className="font-mono text-3xl text-accent/40 font-semibold">{step.number}</span>
                  <h3 className="font-display text-lg font-semibold text-gold mt-2">{step.title}</h3>
                  <p className="text-text-muted text-sm mt-2">{step.desc}</p>
                </div>
              </TiltCard>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Testimonials */}
      <section className="max-w-6xl mx-auto px-6 pb-20">
        <h2 className="font-display text-2xl font-semibold text-center mb-10">What people are saying</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {TESTIMONIALS.map((t, i) => (
            <motion.div
              key={t.name}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.4, delay: i * 0.08 }}
              className="glass rounded-2xl p-6"
            >
              <div className="text-gold text-sm mb-2">{"★".repeat(t.rating)}{"☆".repeat(5 - t.rating)}</div>
              <p className="text-text text-sm italic">"{t.text}"</p>
              <p className="text-text-muted text-xs mt-3 font-mono">— {t.name}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* CTA band */}
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-60px" }}
        transition={{ duration: 0.4 }}
        className="max-w-6xl mx-auto px-6 pb-20"
      >
        <div className="glass rounded-2xl p-10 text-center bg-gradient-to-br from-accent/10 to-gold/5">
          <h2 className="font-display text-3xl font-semibold">
            Hungry? Let's fix that.
          </h2>
          <p className="text-text-muted mt-2">Your next favorite meal is a few taps away.</p>
          <Link
            to="/restaurants"
            className="inline-block mt-6 px-8 py-3 rounded-full bg-accent hover:bg-accent-hover hover:scale-105 transition-all font-medium"
          >
            Order now
          </Link>
        </div>
      </motion.section>

      <Footer />
    </div>
  );
}