import { useEffect } from "react";
import { Routes, Route, useLocation } from "react-router-dom";
import { BrowserRouter } from "react-router-dom";
import { AnimatePresence } from "framer-motion";
import { AuthProvider } from "./context/AuthContext";
import { CartProvider } from "./context/CartContext";
import Navbar from "./components/Navbar";
import AnimatedBackground from "./components/AnimatedBackground";
import PageWrapper from "./components/PageWrapper";
import ProtectedRoute from "./components/ProtectedRoute";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Restaurants from "./pages/Restaurants";
import RestaurantDetail from "./pages/RestaurantDetail";
import Cart from "./pages/Cart";
import Checkout from "./pages/Checkout";
import Orders from "./pages/Orders";
import Dashboard from "./pages/Dashboard";

function AnimatedRoutes() {
  const location = useLocation();
  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route path="/" element={<PageWrapper><Home /></PageWrapper>} />
        <Route path="/login" element={<PageWrapper><Login /></PageWrapper>} />
        <Route path="/restaurants" element={<PageWrapper><Restaurants /></PageWrapper>} />
        <Route path="/restaurants/:id" element={<PageWrapper><RestaurantDetail /></PageWrapper>} />

        <Route
          path="/cart"
          element={
            <PageWrapper>
              <ProtectedRoute roles={["customer"]}>
                <Cart />
              </ProtectedRoute>
            </PageWrapper>
          }
        />
        <Route
          path="/checkout"
          element={
            <PageWrapper>
              <ProtectedRoute roles={["customer"]}>
                <Checkout />
              </ProtectedRoute>
            </PageWrapper>
          }
        />
        <Route
          path="/orders"
          element={
            <PageWrapper>
              <ProtectedRoute roles={["customer"]}>
                <Orders />
              </ProtectedRoute>
            </PageWrapper>
          }
        />
        <Route
          path="/dashboard"
          element={
            <PageWrapper>
              <ProtectedRoute roles={["restaurant", "admin", "delivery"]}>
                <Dashboard />
              </ProtectedRoute>
            </PageWrapper>
          }
        />
      </Routes>
    </AnimatePresence>
  );
}

  export default function App(){
    return(
    <BrowserRouter>
      <AuthProvider>
        <CartProvider>
          <AnimatedBackground />
          <Navbar />
          <AnimatedRoutes />
        </CartProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}