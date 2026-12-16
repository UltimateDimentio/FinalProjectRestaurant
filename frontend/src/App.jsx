import { useState } from 'react'
import heroImg from './assets/hero.png'
import React from "react";
import { BrowserRouter, Routes, Route, NavLink } from "react-router-dom";

import Home from "./pages/Home";
import Menu from "./pages/Menu";
import Ordering from "./pages/Ordering";
import Reservation from "./pages/Reservation";
import Signin from './pages/Signin';
import Signup from './pages/Signup';
import Logout from "./components/Logout";


function App() {
    return (
        <BrowserRouter>
            <div>
                <h1>Restaurant Project</h1>

                {/* ========== NAVIGATION ========== */}
                <nav>
                    <NavLink to="/">Home</NavLink> |{" "}
                    <NavLink to="/menu">Menu</NavLink> |{" "}
                    <NavLink to="/ordering">Ordering</NavLink> |{" "}
                    <NavLink to="/reservation">Reservation</NavLink> | {" "}
                    <NavLink to="/signup">SignUp</NavLink> | {" "}
                    <NavLink to="/signin">SignIn</NavLink> | {" "}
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
                    <Route path="*" element={<h2>Page Not Found</h2>} />
                </Routes>
            </div>
        </BrowserRouter>
    );
}

export default App;