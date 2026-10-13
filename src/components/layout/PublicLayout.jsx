import React from 'react';
import { Outlet } from 'react-router-dom';
import { Navbar } from './Navbar';
import { Footer } from './Footer';
import { ConsultationModalProvider } from '../../context/ConsultationModalContext';

export const PublicLayout = () => {
  return (
    <ConsultationModalProvider>
      <div className="min-h-screen flex flex-col bg-[#fbf8ff]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:z-[100] focus:left-4 focus:top-4 focus:rounded-lg focus:bg-white focus:px-4 focus:py-2 focus:text-[#00288e] focus:shadow-lg"
      >
        Skip to main content
      </a>
      <Navbar />
      <main id="main-content" tabIndex="-1" className="flex-1">
        <Outlet />
      </main>
      <Footer />
      </div>
    </ConsultationModalProvider>
  );
};
