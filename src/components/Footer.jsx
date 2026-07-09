import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer className="glass border-t border-border mt-20">
      <div className="max-w-6xl mx-auto px-6 py-10 grid grid-cols-1 md:grid-cols-4 gap-8">
        <div>
          <p className="font-display text-xl font-semibold">
            Food<span className="text-accent">Hub</span>
          </p>
          <p className="text-text-muted text-sm mt-2">
            Local food, delivered fast — tracked every step of the way.
          </p>
        </div>

        <div>
          <h4 className="font-body font-medium text-text text-sm mb-3">Explore</h4>
          <div className="flex flex-col gap-2 text-sm text-text-muted">
            <Link to="/restaurants" className="hover:text-text transition-colors">Restaurants</Link>
            <Link to="/login?mode=signup" className="hover:text-text transition-colors">Sign up</Link>
          </div>
        </div>

        <div>
          <h4 className="font-body font-medium text-text text-sm mb-3">Partners</h4>
          <div className="flex flex-col gap-2 text-sm text-text-muted">
            <Link to="/login?mode=signup" className="hover:text-text transition-colors">Register your restaurant</Link>
            <Link to="/login?mode=signup" className="hover:text-text transition-colors">Become a delivery partner</Link>
          </div>
        </div>

        <div>
          <h4 className="font-body font-medium text-text text-sm mb-3">FoodHub</h4>
          <p className="text-text-muted text-sm">
             Connecting local restaurants with hungry customers, delivered fast.
          </p>
        </div>
      </div>

      <div className="border-t border-border text-center py-4 text-xs text-text-muted font-mono">
        © {new Date().getFullYear()} FoodHub. Built for demo purposes.
      </div>
    </footer>
  );
}