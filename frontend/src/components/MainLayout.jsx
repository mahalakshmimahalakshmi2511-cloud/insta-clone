import React, { useState } from "react";
import LeftSidebar from "./LeftSidebar";
import MobileBottomNav from "./MobileBottomNav";
import { Outlet } from "react-router-dom";

const MainLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="flex h-screen bg-white overflow-hidden">
      {/* Tablet & Desktop Sidebar */}
      <div className="hidden md:flex md:w-20 lg:w-64 md:flex-col md:fixed md:left-0 md:top-0 md:h-screen md:border-r md:border-gray-200 md:bg-white md:z-40">
        <LeftSidebar sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />
      </div>

      {/* Mobile Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/50 md:hidden transition-opacity"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Mobile Sidebar Drawer */}
      <div
        className={`fixed left-0 top-0 z-40 h-screen w-64 transform bg-white transition-transform duration-300 ease-in-out md:hidden ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <LeftSidebar sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />
      </div>

      {/* Main Content */}
      <main className="flex-1 w-full md:ml-20 lg:ml-64 h-screen overflow-y-auto pb-16 md:pb-0 relative">
        <Outlet context={{ sidebarOpen, setSidebarOpen }} />
      </main>

      {/* Mobile Bottom Navigation */}
      <div className="fixed bottom-0 left-0 right-0 z-50 border-t border-gray-200 bg-white md:hidden">
        <MobileBottomNav />
      </div>
    </div>
  );
};

export default MainLayout;

