import React, { useState } from "react";
import { useApp } from "../context/AppContext.tsx";
import { 
  ShoppingBag, 
  Heart, 
  GitCompare, 
  User as UserIcon, 
  Search, 
  Menu, 
  X, 
  LogOut, 
  LayoutDashboard, 
  UserCheck 
} from "lucide-react";

export const Header: React.FC = () => {
  const { 
    currentUser, 
    cart, 
    wishlist, 
    compareList, 
    currentView, 
    navigate, 
    logout 
  } = useApp();

  const [menuOpen, setMenuOpen] = useState(false);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const cartCount = cart.reduce((acc, item) => acc + item.qty, 0);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate("products");
      // Set query in session/search state if needed
      const searchInput = document.getElementById("search-input-field") as HTMLInputElement;
      if (searchInput) {
        searchInput.value = searchQuery;
        searchInput.dispatchEvent(new Event("input", { bubbles: true }));
      }
      setSearchQuery("");
    }
  };

  return (
    <header className="sticky top-0 z-40 glass-header shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <div className="flex items-center cursor-pointer" onClick={() => { navigate("home"); setMenuOpen(false); }}>
            <span className="text-2xl font-black tracking-tight text-blue-600 font-sans">
              SHOP<span className="text-gray-900">EZ</span>
            </span>
          </div>

          {/* Inline Search Bar */}
          <form onSubmit={handleSearchSubmit} className="hidden md:flex flex-1 max-w-md mx-8 relative">
            <input
              type="text"
              placeholder="Search products, brands, categories..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full glass-input rounded-full py-2 pl-4 pr-10 text-sm transition-all shadow-xs focus:ring-2 focus:ring-blue-500/20"
            />
            <button type="submit" className="absolute right-3 top-2.5 text-gray-400 hover:text-blue-500 transition-colors">
              <Search className="h-4 w-4" />
            </button>
          </form>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center space-x-6">
            <button
              onClick={() => navigate("products")}
              className={`text-sm font-medium transition-colors ${currentView === "products" ? "text-blue-600" : "text-gray-600 hover:text-blue-600"}`}
            >
              Shop
            </button>
            
            <button
              onClick={() => navigate("compare")}
              className={`flex items-center text-sm font-medium transition-colors relative py-1.5 ${currentView === "compare" ? "text-blue-600" : "text-gray-600 hover:text-blue-600"}`}
            >
              <GitCompare className="h-4 w-4 mr-1" />
              Compare
              {compareList.length > 0 && (
                <span className="absolute -top-1.5 -right-2 bg-blue-500 text-white text-[10px] font-bold rounded-full h-4 w-4 flex items-center justify-center animate-bounce">
                  {compareList.length}
                </span>
              )}
            </button>

            <button
              onClick={() => navigate("wishlist")}
              className={`flex items-center text-sm font-medium transition-colors relative py-1.5 ${currentView === "wishlist" ? "text-blue-600" : "text-gray-600 hover:text-blue-600"}`}
            >
              <Heart className="h-4 w-4 mr-1" />
              Wishlist
              {wishlist.length > 0 && (
                <span className="absolute -top-1.5 -right-2 bg-rose-500 text-white text-[10px] font-bold rounded-full h-4 w-4 flex items-center justify-center">
                  {wishlist.length}
                </span>
              )}
            </button>

            <button
              onClick={() => navigate("cart")}
              className={`flex items-center text-sm font-medium transition-colors relative py-1.5 ${currentView === "cart" ? "text-blue-600" : "text-gray-600 hover:text-blue-600"}`}
            >
              <ShoppingBag className="h-4 w-4 mr-1" />
              Cart
              {cartCount > 0 && (
                <span className="absolute -top-1.5 -right-2 bg-blue-600 text-white text-[10px] font-bold rounded-full h-4 w-4 flex items-center justify-center">
                  {cartCount}
                </span>
              )}
            </button>

            {/* Profile Dropdown */}
            <div className="relative">
              {currentUser ? (
                <div>
                  <button
                    onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
                    className="flex items-center space-x-1.5 glass-button rounded-full py-1.5 px-3 text-sm font-medium text-gray-700 focus:outline-none shadow-xs cursor-pointer"
                  >
                    {currentUser.profilePic ? (
                      <img src={currentUser.profilePic} alt="avatar" className="h-5 w-5 rounded-full object-cover" />
                    ) : (
                      <div className="h-5 w-5 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center text-xs font-bold uppercase">
                        {currentUser.name.charAt(0)}
                      </div>
                    )}
                    <span className="max-w-[80px] truncate">{currentUser.name}</span>
                  </button>

                  {profileDropdownOpen && (
                    <div className="absolute right-0 mt-2 w-48 glass-panel rounded-2xl shadow-lg py-1.5 text-sm text-gray-700 z-50 animate-fade-in">
                      <div className="px-4 py-2 border-b border-gray-50">
                        <p className="font-semibold text-gray-950 truncate">{currentUser.name}</p>
                        <p className="text-xs text-gray-400 truncate">{currentUser.email}</p>
                      </div>

                      <button
                        onClick={() => { navigate("profile"); setProfileDropdownOpen(false); }}
                        className="w-full text-left px-4 py-2 hover:bg-gray-50 hover:text-blue-600 transition-colors flex items-center"
                      >
                        <UserIcon className="h-4 w-4 mr-2 text-gray-400" />
                        My Profile
                      </button>

                      <button
                        onClick={() => { navigate("orders"); setProfileDropdownOpen(false); }}
                        className="w-full text-left px-4 py-2 hover:bg-gray-50 hover:text-blue-600 transition-colors flex items-center"
                      >
                        <ShoppingBag className="h-4 w-4 mr-2 text-gray-400" />
                        My Orders
                      </button>

                      {currentUser.role === "admin" && (
                        <button
                          onClick={() => { navigate("admin"); setProfileDropdownOpen(false); }}
                          className="w-full text-left px-4 py-2 hover:bg-gray-50 hover:text-blue-600 text-blue-600 font-medium transition-colors flex items-center"
                        >
                          <LayoutDashboard className="h-4 w-4 mr-2 text-blue-500" />
                          Admin Panel
                        </button>
                      )}

                      <button
                        onClick={() => { logout(); setProfileDropdownOpen(false); }}
                        className="w-full text-left px-4 py-2 hover:bg-rose-50 text-rose-600 transition-colors flex items-center border-t border-gray-50 mt-1"
                      >
                        <LogOut className="h-4 w-4 mr-2 text-rose-500" />
                        Logout
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <button
                  onClick={() => navigate("profile")}
                  className="bg-blue-600 text-white rounded-full py-2 px-5 text-sm font-medium hover:bg-blue-700 active:scale-95 transition-all shadow-md shadow-blue-100 flex items-center"
                >
                  <UserIcon className="h-4 w-4 mr-1.5" />
                  Sign In
                </button>
              )}
            </div>
          </nav>

          {/* Mobile Menu Button */}
          <div className="flex items-center space-x-4 lg:hidden">
            {/* Quick Cart */}
            <button
              onClick={() => navigate("cart")}
              className="relative p-1.5 text-gray-600 hover:text-blue-600 transition-all"
            >
              <ShoppingBag className="h-5 w-5" />
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-blue-600 text-white text-[9px] font-bold rounded-full h-4 w-4 flex items-center justify-center">
                  {cartCount}
                </span>
              )}
            </button>

            <button
              onClick={() => setMenuOpen(!menuOpen)}
              className="p-1.5 text-gray-600 hover:text-blue-600 transition-all focus:outline-none"
            >
              {menuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {menuOpen && (
        <div className="lg:hidden border-t border-white/20 glass-panel px-4 pt-2 pb-6 space-y-3 z-30 relative animate-slide-down shadow-md">
          {/* Mobile Search */}
          <form onSubmit={handleSearchSubmit} className="relative py-2">
            <input
              type="text"
              placeholder="Search items..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full glass-input rounded-full py-2 pl-4 pr-10 text-sm transition-all shadow-xs"
            />
            <button type="submit" className="absolute right-3 top-4.5 text-gray-400 hover:text-blue-500 transition-colors">
              <Search className="h-4 w-4" />
            </button>
          </form>

          <button
            onClick={() => { navigate("products"); setMenuOpen(false); }}
            className={`w-full text-left py-2 px-3 rounded-lg text-sm font-semibold transition-colors ${currentView === "products" ? "bg-blue-50 text-blue-600" : "text-gray-700 hover:bg-gray-50"}`}
          >
            All Products
          </button>

          <button
            onClick={() => { navigate("compare"); setMenuOpen(false); }}
            className={`w-full text-left py-2 px-3 rounded-lg text-sm font-semibold transition-colors flex items-center justify-between ${currentView === "compare" ? "bg-blue-50 text-blue-600" : "text-gray-700 hover:bg-gray-50"}`}
          >
            <span className="flex items-center"><GitCompare className="h-4 w-4 mr-2" /> Product Comparison</span>
            {compareList.length > 0 && <span className="bg-blue-500 text-white text-xs font-bold rounded-full px-2 py-0.5">{compareList.length}</span>}
          </button>

          <button
            onClick={() => { navigate("wishlist"); setMenuOpen(false); }}
            className={`w-full text-left py-2 px-3 rounded-lg text-sm font-semibold transition-colors flex items-center justify-between ${currentView === "wishlist" ? "bg-blue-50 text-blue-600" : "text-gray-700 hover:bg-gray-50"}`}
          >
            <span className="flex items-center"><Heart className="h-4 w-4 mr-2" /> Wishlist</span>
            {wishlist.length > 0 && <span className="bg-rose-500 text-white text-xs font-bold rounded-full px-2 py-0.5">{wishlist.length}</span>}
          </button>

          {currentUser ? (
            <div className="border-t border-gray-100 pt-3 mt-3 space-y-2">
              <div className="px-3 py-1 text-xs font-semibold text-gray-400 uppercase tracking-wider">
                Account Options
              </div>
              
              <button
                onClick={() => { navigate("profile"); setMenuOpen(false); }}
                className={`w-full text-left py-2 px-3 rounded-lg text-sm font-semibold transition-colors flex items-center ${currentView === "profile" ? "bg-blue-50 text-blue-600" : "text-gray-700 hover:bg-gray-50"}`}
              >
                <UserIcon className="h-4 w-4 mr-2" /> My Profile
              </button>

              <button
                onClick={() => { navigate("orders"); setMenuOpen(false); }}
                className={`w-full text-left py-2 px-3 rounded-lg text-sm font-semibold transition-colors flex items-center ${currentView === "orders" ? "bg-blue-50 text-blue-600" : "text-gray-700 hover:bg-gray-50"}`}
              >
                <ShoppingBag className="h-4 w-4 mr-2" /> My Orders
              </button>

              {currentUser.role === "admin" && (
                <button
                  onClick={() => { navigate("admin"); setMenuOpen(false); }}
                  className={`w-full text-left py-2 px-3 rounded-lg text-sm font-semibold transition-colors flex items-center text-blue-600 ${currentView === "admin" ? "bg-blue-50" : "hover:bg-gray-50"}`}
                >
                  <LayoutDashboard className="h-4 w-4 mr-2" /> Admin Dashboard
                </button>
              )}

              <button
                onClick={() => { logout(); setMenuOpen(false); }}
                className="w-full text-left py-2 px-3 rounded-lg text-sm font-semibold text-rose-600 hover:bg-rose-50 transition-colors flex items-center"
              >
                <LogOut className="h-4 w-4 mr-2" /> Logout
              </button>
            </div>
          ) : (
            <button
              onClick={() => { navigate("profile"); setMenuOpen(false); }}
              className="w-full mt-3 bg-blue-600 text-white rounded-full py-2.5 text-center text-sm font-semibold hover:bg-blue-700 transition-all flex items-center justify-center"
            >
              <UserIcon className="h-4 w-4 mr-2" />
              Sign In / Register
            </button>
          )}
        </div>
      )}
    </header>
  );
};
