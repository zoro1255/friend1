/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { auth } from './firebase';
import { cn } from './lib/utils';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Home from './pages/Home';
import Browse from './pages/Browse';
import Categories from './pages/Categories';
import HowItWorks from './pages/HowItWorks';
import ToolDetail from './pages/ToolDetail';
import Profile from './pages/Profile';
import Admin from './pages/Admin';
import ComingSoon from './pages/ComingSoon';
import Login from './pages/Login';
import ScrollToTop from './components/ScrollToTop';

export default function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [showLoginModal, setShowLoginModal] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setIsLoggedIn(!!user);
      setIsLoading(false);
      if (user) {
        setShowLoginModal(false);
      }
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!isLoggedIn && !showLoginModal && !isLoading) {
      const handleClick = (e: MouseEvent) => {
        // Intercept clicks to show login modal if not logged in
        // This allows scrolling but prevents any "access" or interaction
        e.preventDefault();
        e.stopPropagation();
        setShowLoginModal(true);
      };
      window.addEventListener('click', handleClick, true);
      return () => window.removeEventListener('click', handleClick, true);
    }
  }, [isLoggedIn, showLoginModal, isLoading]);

  const handleSignOut = () => {
    signOut(auth);
    // When signing out, show the login modal immediately as per request
    setShowLoginModal(true);
  };

  if (isLoading) {
    return (
      <div className="fixed inset-0 flex items-center justify-center bg-[#0a0a0a] z-[1000]">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-accent border-t-transparent rounded-full animate-spin"></div>
          <p className="font-syne text-white2 uppercase tracking-widest text-xs">Please wait...</p>
        </div>
      </div>
    );
  }

  return (
    <Router>
      <ScrollToTop />
      <div className="min-h-screen flex flex-col relative">
        {!isLoggedIn && showLoginModal && <Login />}
        <Navbar onSignOut={handleSignOut} />
        <main className={cn("flex-grow", !isLoggedIn && showLoginModal && "blur-[4px] pointer-events-none")}>
          <Routes>
            {isLoggedIn ? (
              <>
                <Route path="/" element={<Home />} />
                <Route path="/browse" element={<Browse />} />
                <Route path="/categories" element={<Categories />} />
                <Route path="/how-it-works" element={<HowItWorks />} />
                <Route path="/tool/:id" element={<ToolDetail />} />
                <Route path="/profile" element={<Profile />} />
                <Route path="/admin" element={<Admin />} />
                <Route path="/coming-soon" element={<ComingSoon />} />
                <Route path="*" element={<ComingSoon />} />
              </>
            ) : (
              <Route path="*" element={<Home />} />
            )}
          </Routes>
        </main>
        <Footer />
      </div>
    </Router>
  );
}

