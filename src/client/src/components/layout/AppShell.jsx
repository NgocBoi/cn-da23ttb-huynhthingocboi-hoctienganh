import React, { useState } from 'react';
import Sidebar from './Sidebar';
import HeaderBar from './HeaderBar';

export default function AppShell({ children }) {
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen flex bg-[#F8FAFC] dark:bg-gray-900 text-gray-900 dark:text-gray-100 transition-colors">
      {/* Sidebar cố định bên trái (Desktop) và dạng ngăn kéo khi nhấn nút menu (Mobile) */}
      <Sidebar
        mobileOpen={mobileSidebarOpen}
        onCloseMobile={() => setMobileSidebarOpen(false)}
      />

      {/* Cột nội dung chính */}
      <div className="flex-1 flex flex-col min-w-0 bg-[#F8FAFC] dark:bg-gray-900">
        {/* Top Header Bar */}
        <HeaderBar onOpenMobileMenu={() => setMobileSidebarOpen(true)} />

        {/* Nội dung trang */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}

