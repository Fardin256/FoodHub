import { createContext, useContext, useEffect, useState } from "react";
import { watchAuthState, logout as firebaseLogout } from "../firebase/authService";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null); // { uid, name, email, role, ... } profile
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = watchAuthState((result) => {
      setUser(result ? result.profile : null);
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  async function logout() {
    await firebaseLogout();
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, setUser, loading, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}