import { useState } from 'react'
import heroImg from './assets/hero.png'
import React from "react";
import { Routes, Route, NavLink } from "react-router-dom";
import { useAuth } from "./auth/AuthContext";

import Home from "./pages/Home";
import Menu from "./pages/Menu";
import Ordering from "./pages/Ordering";
import Reservation from "./pages/Reservation";
import Signin from './pages/Signin';
import Signup from './pages/Signup';
import Logout from "./components/Logout";
import UserPage from "./pages/UserPage";

import MenuAdministrator from "./pages/Administrator/MenuAdministrator";
import OrderingManagement from "./pages/Administrator/OrderingManagement";
import ReservationManagement from "./pages/Administrator/ReservationManagement";
import UserManagement from "./pages/Administrator/UserManagement";

import ProtectedRoute from "./auth/ProtectedRoute";

function AdminRoute({ children }) {
    const { user, loading } = useAuth();

    if (loading) {
        return <p>Checking authentication...</p>;
    }

    if (!user) {
        return <Navigate to="/signin" replace />;
    }

    if (user.role !== "admin") {
        return <Navigate to="/account" replace />;
    }

    return children;
}

function App() {
    const { user, loading } = useAuth();
    
    return (
            <div>
                <h1>Restaurant Project</h1>

                {/* ========== NAVIGATION ========== */}
                <nav>
                    <NavLink to="/">Home</NavLink> |{" "}
                    <NavLink to="/menu">Menu</NavLink> |{" "}
                    <NavLink to="/ordering">Ordering</NavLink> |{" "}
                    <NavLink to="/reservation">Reservation</NavLink> | {" "}
                    <NavLink to="/signup">SignUp</NavLink> | {" "}
                    {!loading && (
                        user
                            ? <NavLink to="/account">My Account</NavLink>
                            : <NavLink to="/signin">SignIn</NavLink>
                    )}
                    {user?.role === "admin" && (
                        <NavLink to="/admin">Administrator</NavLink>
                    )}
                </nav>

                <hr />

                {/* ========== ROUTES ========== */}
                <Routes>
                    <Route path="/" element={<Home />} />
                    <Route path="/menu" element={<Menu />} />
                    <Route path="/ordering" element={<Ordering />} />
                    <Route path="/reservation" element={<Reservation />} />
                    <Route path="/signup" element={<Signup />} />
                    <Route path="/signin" element={<Signin />} />
                    <Route path="/account" element={<ProtectedRoute><UserPage/></ProtectedRoute>}/>

                    <Route path="/admin" element={<AdminRoute><MenuAdministrator /></AdminRoute>}/>
                    <Route path="/admin/orders" element={<AdminRoute><OrderingManagement /></AdminRoute>}/>
                    <Route path="/admin/reservations" element={<AdminRoute><ReservationManagement /></AdminRoute>}/>
                    <Route path="/admin/users" element={<AdminRoute><UserManagement /></AdminRoute>}/>
                    <Route path="*" element={<h2>Page Not Found</h2>} />
                </Routes>
            </div>
    );
}

export default App;