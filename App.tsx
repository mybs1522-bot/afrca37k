import React, { useEffect, useRef } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import LandingPage from './pages/LandingPage';
import CheckoutPage from './pages/CheckoutPage';
import { trackPageView, trackViewContent } from './lib/pixel';

const App: React.FC = () => {
  const { pathname } = useLocation();
  // index.html already fires PageView for the first page load
  const firstLoad = useRef(true);

  useEffect(() => {
    window.scrollTo(0, 0);
    if (firstLoad.current) firstLoad.current = false;
    else trackPageView();
    trackViewContent();
  }, [pathname]);

  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/checkout" element={<CheckoutPage />} />
    </Routes>
  );
};

export default App;