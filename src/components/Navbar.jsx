import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";

export default function Navbar() {
    const { user, logout } = useAuth();
    const { itemCount } = useCart();
    const navigate = useNavigate();

    async function handleLogout() {
        await logout();
        navigate("/");
    }

    return (
        <nav className="sticky top-0 z-50 glass border-b border-border">
            <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
                <Link to="/" className="font-display text-xl font-semibold text-text tracking-tight">
                    Food<span className="text-accent">Hub</span>
                </Link>

                <div className="flex items-center gap-6 font-body text-sm">
                    <Link to="/restaurants" className="text-text-muted hover:text-text transition-colors">
                        Restaurants
                    </Link>

                    {user && (user.role === "restaurant" || user.role === "admin" || user.role === "delivery") && (
                        <Link to="/dashboard" className="text-text-muted hover:text-text transition-colors">
                            Dashboard
                        </Link>
                    )}

                    {user && user.role === "customer" && (
                        <Link to="/orders" className="text-text-muted hover:text-text transition-colors">
                            My Orders
                        </Link>
                    )}

                    {user && user.role === "customer" && (
                        <Link to="/cart" className="relative text-text-muted hover:text-text transition-colors">
                            Cart
                            {itemCount > 0 && (
                                <span className="absolute -top-2 -right-3 bg-accent text-text text-xs font-mono rounded-full w-5 h-5 flex items-center justify-center">
                                    {itemCount}
                                </span>
                            )}
                        </Link>
                    )}

                    {user ? (
                        <button
                            onClick={handleLogout}
                            className="px-4 py-2 rounded-full bg-surface-raised hover:bg-accent transition-colors"
                        >
                            Log out
                        </button>
                    ) : (
                        <div className="flex items-center gap-3">
                            <Link
                                to="/login?mode=login"
                                className="text-text-muted hover:text-text transition-colors"
                            >
                                Log in
                            </Link>
                            <Link
                                to="/login?mode=signup"
                                className="px-4 py-2 rounded-full bg-accent hover:bg-accent-hover transition-colors text-text"
                            >
                                Sign up
                            </Link>
                        </div>
                    )}
                </div>
            </div>
        </nav>
    );
}