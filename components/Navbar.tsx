
import React from 'react';
import { User, Category, Market } from '../types';

interface NavbarProps {
  user: User | null;
  onAuthClick: () => void;
  onLogout: () => void;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  selectedCategory: Category | 'All';
  onCategoryChange: (cat: Category | 'All') => void;
  selectedMarket: Market;
  onMarketChange: (market: Market) => void;
  onLogoClick: () => void;
  onDashboardClick: () => void;
  onWishlistClick: () => void;
  onAIToolsClick: () => void;
  showDashboard: boolean;
}

const Navbar: React.FC<NavbarProps> = ({ 
  user, 
  onAuthClick, 
  onLogout, 
  searchQuery, 
  setSearchQuery,
  selectedCategory,
  onCategoryChange,
  selectedMarket,
  onMarketChange,
  onLogoClick,
  onDashboardClick,
  onWishlistClick,
  onAIToolsClick,
  showDashboard
}) => {
  return (
    <nav className="bg-white lg:bg-white border-b sticky top-0 z-50 shadow-sm">
      {/* Desktop Navbar */}
      <div className="hidden lg:block max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          <div className="flex items-center gap-2 cursor-pointer" onClick={onLogoClick}>
            <div className="w-10 h-10 bg-green-600 rounded-lg flex items-center justify-center">
              <i className="fas fa-bolt text-white text-xl"></i>
            </div>
            <span className="font-bold text-xl tracking-tight text-gray-800">
              BTQA <span className="text-green-600">Quick</span>
            </span>
          </div>

          <div className="flex-1 max-w-2xl mx-8 flex gap-2">
            <div className="relative w-36">
              <select
                value={selectedMarket}
                onChange={(e) => onMarketChange(e.target.value as Market)}
                className="block w-full pl-3 pr-8 py-2 border border-gray-300 rounded-full bg-gray-50 focus:outline-none focus:ring-2 focus:ring-green-500 focus:bg-white transition-all text-xs font-bold text-gray-700 appearance-none cursor-pointer"
              >
                {Object.values(Market).map((m) => (
                  <option key={m} value={m}>{m}</option>
                ))}
              </select>
              <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                <i className="fas fa-globe text-[10px] text-gray-400"></i>
              </div>
            </div>
            <div className="relative w-40">
              <select
                value={selectedCategory}
                onChange={(e) => onCategoryChange(e.target.value as any)}
                className="block w-full pl-3 pr-8 py-2 border border-gray-300 rounded-full bg-gray-50 focus:outline-none focus:ring-2 focus:ring-green-500 focus:bg-white transition-all text-xs font-bold text-gray-700 appearance-none cursor-pointer"
              >
                <option value="All">All Categories</option>
                {Object.values(Category).map((cat) => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
              <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                <i className="fas fa-chevron-down text-[10px] text-gray-400"></i>
              </div>
            </div>
            <div className="relative flex-1">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center">
                <i className="fas fa-search text-gray-400"></i>
              </span>
              <input
                type="text"
                placeholder={`Search in ${selectedMarket}...`}
                className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-full bg-gray-50 focus:outline-none focus:ring-2 focus:ring-green-500 focus:bg-white transition-all text-sm"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>

          <div className="flex items-center gap-4">
            <button 
              onClick={onWishlistClick}
              className="w-10 h-10 bg-gray-50 text-gray-600 rounded-full flex items-center justify-center hover:bg-gray-100 transition-all shadow-sm border border-gray-100 group"
              title="My Wishlist"
            >
              <i className="fas fa-heart text-lg group-hover:scale-110 transition-transform text-red-500"></i>
            </button>
            <button 
              onClick={onAIToolsClick}
              className="w-10 h-10 bg-green-50 text-green-600 rounded-full flex items-center justify-center hover:bg-green-100 transition-all shadow-sm border border-green-100 group"
              title="AI Assistant"
            >
              <i className="fas fa-robot text-lg group-hover:scale-110 transition-transform"></i>
            </button>
            {user ? (
              <>
                {user.role === 'seller' && (
                  <button 
                    onClick={onDashboardClick}
                    className={`text-sm font-bold px-3 py-2 rounded-lg transition-colors ${showDashboard ? 'bg-green-100 text-green-700' : 'text-gray-600 hover:bg-gray-100'}`}
                  >
                    <i className="fas fa-chart-line mr-2"></i>
                    Dashboard
                  </button>
                )}
                {user.role === 'admin' && (
                  <button 
                    onClick={onDashboardClick}
                    className={`text-sm font-bold px-3 py-2 rounded-lg transition-colors ${showDashboard ? 'bg-purple-100 text-purple-700' : 'text-gray-600 hover:bg-gray-100'}`}
                  >
                    <i className="fas fa-shield-alt mr-2"></i>
                    Admin
                  </button>
                )}
                <div className="flex flex-col items-end">
                  <span className="text-sm font-medium text-gray-700">{user.name}</span>
                  <span className="text-xs text-gray-500 capitalize">{user.role}</span>
                </div>
                <button 
                  onClick={onLogout}
                  className="p-2 text-gray-500 hover:text-red-600 transition-colors"
                  title="Logout"
                >
                  <i className="fas fa-sign-out-alt text-lg"></i>
                </button>
              </>
            ) : (
              <button
                onClick={onAuthClick}
                className="bg-green-600 text-white px-5 py-2 rounded-full font-semibold text-sm hover:bg-green-700 transition-colors shadow-sm"
              >
                Sign In
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Navbar (Matching Image) */}
      <div className="lg:hidden bg-[#0a3d1d] px-4 pt-3 pb-4 space-y-3">
        <div className="flex items-center gap-3">
          <div className="flex-shrink-0 bg-[#1a4d2d] rounded-lg px-3 py-2 flex items-center gap-2 border border-white/10 relative overflow-hidden">
            <select 
              value={selectedMarket}
              onChange={(e) => onMarketChange(e.target.value as Market)}
              className="absolute inset-0 opacity-0 cursor-pointer"
            >
              {Object.values(Market).map(m => <option key={m} value={m}>{m}</option>)}
            </select>
            <span className="text-white text-xs font-bold">{selectedMarket}</span>
            <i className="fas fa-chevron-down text-[10px] text-white/60"></i>
          </div>
          
          <div className="flex-1 relative">
            <input
              type="text"
              placeholder="I am looking for..."
              className="w-full bg-[#1a4d2d] border border-white/10 rounded-lg pl-4 pr-10 py-2.5 text-white text-sm placeholder:text-white/40 focus:outline-none"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            <button className="absolute right-3 top-1/2 -translate-y-1/2 text-white/60">
              <i className="fas fa-search"></i>
            </button>
          </div>

          <button 
            onClick={onAIToolsClick}
            className="w-10 h-10 bg-white/10 text-white rounded-full flex items-center justify-center border border-white/10"
          >
            <i className="fas fa-robot"></i>
          </button>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
