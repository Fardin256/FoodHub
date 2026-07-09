import { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { login, signup } from "../firebase/authService";
import { createRestaurant, claimSeededRestaurant } from "../firebase/restaurantService";
import { useAuth } from "../context/AuthContext";
import { motion, AnimatePresence } from "framer-motion";

export default function Login() {
    const [searchParams] = useSearchParams();
    const [mode, setMode] = useState(searchParams.get("mode") === "login" ? "login" : "signup");
    useEffect(() => {
        setMode(searchParams.get("mode") === "login" ? "login" : "signup");
    }, [searchParams]);
    const [role, setRole] = useState("customer");
    const [form, setForm] = useState({ name: "", email: "", password: "", phone: "", restaurantName: "", adminKey: "" });
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const { setUser } = useAuth();
    const navigate = useNavigate();

    function update(field, value) {
        setForm((f) => ({ ...f, [field]: value }));
    }

    async function handleSubmit(e) {
        e.preventDefault();
        setError("");
        setLoading(true);

        if (mode === "signup" && role === "admin" && form.adminKey !== import.meta.env.VITE_ADMIN_SIGNUP_KEY) {
            setError("Invalid admin access key.");
            setLoading(false);
            return;
        }

        try {
            if (mode === "login") {
                const profile = await login(form.email, form.password);
                setUser(profile);
            } else {
                const profile = await signup({
                    name: form.name,
                    email: form.email,
                    password: form.password,
                    phone: form.phone,
                    role,
                });
                if (role === "restaurant") {
                    const restaurantName = form.restaurantName || `${form.name}'s Kitchen`;
                    const claimedId = await claimSeededRestaurant(restaurantName, profile.uid);
                    if (!claimedId) {
                        await createRestaurant(profile.uid, { name: restaurantName });
                    }
                }
                setUser(profile);
            }
            navigate("/");
        } catch (err) {
            setError(err.message.replace("Firebase: ", ""));
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center px-6">
            <div className="glass rounded-2xl p-8 max-w-md w-full">
                <AnimatePresence mode="wait">
                    <motion.div
                        key={mode}
                        initial={{ opacity: 0, y: -6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 6 }}
                        transition={{ duration: 0.2 }}
                    >
                        <h1 className="font-display text-2xl font-semibold mb-1">
                            {mode === "login" ? "Welcome back" : "Create your account"}
                        </h1>
                        <p className="text-text-muted text-sm mb-6">
                            {mode === "login" ? "Log in to order or manage your kitchen." : "Join FoodHub in a minute."}
                        </p>
                    </motion.div>
                </AnimatePresence>

                <form onSubmit={handleSubmit} className="space-y-3">
                    <AnimatePresence>
                        {mode === "signup" && (
                            <motion.div
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: "auto" }}
                                exit={{ opacity: 0, height: 0 }}
                                transition={{ duration: 0.25, ease: "easeInOut" }}
                                className="space-y-3 overflow-hidden"
                            >
                                <div className="flex gap-2 mb-2">
                                    {["customer", "restaurant", "delivery", "admin"].map((r) => (
                                        <button
                                            type="button"
                                            key={r}
                                            onClick={() => setRole(r)}
                                            className={`flex-1 py-2 rounded-lg text-xs font-mono capitalize transition-colors ${role === r ? "bg-accent text-text" : "bg-surface-raised text-text-muted"
                                                }`}
                                        >
                                            {r}
                                        </button>
                                    ))}
                                </div>
                                <input
                                    type="text"
                                    placeholder="Full name"
                                    required
                                    value={form.name}
                                    onChange={(e) => update("name", e.target.value)}
                                    className="w-full px-4 py-2.5 rounded-lg bg-surface-raised border border-border focus:border-accent outline-none placeholder:text-text-muted"
                                />
                                <input
                                    type="tel"
                                    placeholder="Phone number"
                                    required
                                    value={form.phone}
                                    onChange={(e) => update("phone", e.target.value)}
                                    className="w-full px-4 py-2.5 rounded-lg bg-surface-raised border border-border focus:border-accent outline-none placeholder:text-text-muted"
                                />
                                {role === "restaurant" && (
                                    <input
                                        type="text"
                                        placeholder="Restaurant name"
                                        required
                                        value={form.restaurantName}
                                        onChange={(e) => update("restaurantName", e.target.value)}
                                        className="w-full px-4 py-2.5 rounded-lg bg-surface-raised border border-border focus:border-accent outline-none placeholder:text-text-muted"
                                    />
                                )}
                                {role === "admin" && (
                                    <input
                                        type="password"
                                        placeholder="Admin access key"
                                        required
                                        value={form.adminKey}
                                        onChange={(e) => update("adminKey", e.target.value)}
                                        className="w-full px-4 py-2.5 rounded-lg bg-surface-raised border border-border focus:border-accent outline-none placeholder:text-text-muted"
                                    />
                                )}
                            </motion.div>
                        )}
                    </AnimatePresence>
                    <input
                        type="email"
                        placeholder="Email"
                        required
                        value={form.email}
                        onChange={(e) => update("email", e.target.value)}
                        className="w-full px-4 py-2.5 rounded-lg bg-surface-raised border border-border focus:border-accent outline-none placeholder:text-text-muted"
                    />
                    <input
                        type="password"
                        placeholder="Password"
                        required
                        minLength={6}
                        value={form.password}
                        onChange={(e) => update("password", e.target.value)}
                        className="w-full px-4 py-2.5 rounded-lg bg-surface-raised border border-border focus:border-accent outline-none placeholder:text-text-muted"
                    />

                    {error && <p className="text-nonveg text-sm">{error}</p>}

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full py-2.5 rounded-lg bg-accent hover:bg-accent-hover disabled:opacity-60 transition-colors font-medium mt-2"
                    >
                        {loading ? "Please wait…" : mode === "login" ? "Log in" : "Sign up"}
                    </button>
                </form>

                <button
                    onClick={() => setMode(mode === "login" ? "signup" : "login")}
                    className="text-text-muted text-sm mt-4 hover:text-text transition-colors"
                >
                    {mode === "login" ? "New here? Create an account" : "Already have an account? Log in"}
                </button>
            </div>
        </div>
    );
}