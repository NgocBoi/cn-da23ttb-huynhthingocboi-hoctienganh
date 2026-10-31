import React from 'react';
import Sidebar from './Sidebar';
import HeaderBar from './HeaderBar';
import BottomNav from './BottomNav';

export default function AppShell({ children }) {
  return (
    <div className="min-h-screen flex bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-100 transition-colors">
      {/* Sidebar cố định bên trái (Desktop) */}
      <Sidebar />

      {/* Cột nội dung chính */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Header Bar */}
        <HeaderBar />

        {/* Nội dung trang (có chừa khoảng đệm dưới cho BottomNav trên mobile) */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 pb-20 md:pb-8 max-w-7xl w-full mx-auto">
          {children}
        </main>

        {/* Bottom Nav (Mobile) */}
        <BottomNav />
      </div>
    </div>
  );
}

