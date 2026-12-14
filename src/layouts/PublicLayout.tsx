import React from 'react';
import { Header } from '../components/Header';
import { Footer } from '../components/Footer';

export const PublicLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <div className="min-h-screen flex flex-col bg-[#F5F8FC] text-[#080F1D] overflow-x-clip">
      <Header />
      <main className="flex-1 min-w-0">{children}</main>
      <Footer />
    </div>
  );
};
