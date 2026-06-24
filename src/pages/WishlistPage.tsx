import React from "react";
import { useApp } from "../context/AppContext.tsx";
import { Trash2, ShoppingCart, Heart, ExternalLink } from "lucide-react";

export const WishlistPage: React.FC = () => {
  const { 
    wishlist, 
    toggleWishlist, 
    addToCart, 
    navigate 
  } = useApp();

  return (
    <div className="font-sans text-gray-900 bg-transparent min-h-screen py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <h1 className="text-3xl font-extrabold tracking-tight text-gray-900 mb-8">My Wishlist</h1>

        {wishlist.length === 0 ? (
          <div className="glass-panel rounded-3xl p-12 text-center shadow-lg">
            <span className="text-4xl">❤️</span>
            <h3 className="font-extrabold text-xl text-gray-900 mt-4">Your Wishlist is Empty</h3>
            <p className="text-gray-500 text-sm mt-2 max-w-sm mx-auto">
              Save products that catch your eye. Log in to your SHOPEZ account and toggle wishlist cards inside the catalog to populate your list.
            </p>
            <button
              onClick={() => navigate("products")}
              className="mt-6 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-full px-6 py-2.5 text-sm transition-all shadow-md"
            >
              Discover Products
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {wishlist.map((p) => (
              <div key={p.id} className="group glass-card glass-card-hover rounded-3xl transition-all flex flex-col overflow-hidden relative">
                
                {/* Trash button overlay */}
                <button
                  onClick={() => toggleWishlist(p)}
                  className="absolute top-4 right-4 z-10 p-2.5 rounded-full shadow-md backdrop-blur-md bg-white text-gray-400 hover:text-rose-500 hover:bg-rose-50 transition-colors border border-gray-100"
                >
                  <Trash2 className="h-4 w-4" />
                </button>

                {/* Product Image */}
                <div className="h-48 w-full bg-gray-50 overflow-hidden relative cursor-pointer" onClick={() => navigate("product-details", p.id)}>
                  <img src={p.image} alt={p.name} className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300" />
                </div>

                {/* Details */}
                <div className="p-5 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between text-xs text-gray-400 font-semibold">
                      <span>{p.brand}</span>
                      <span className="bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">{p.category}</span>
                    </div>

                    <h3 
                      onClick={() => navigate("product-details", p.id)}
                      className="font-bold text-gray-900 mt-2 line-clamp-1 hover:text-blue-600 text-base cursor-pointer"
                    >
                      {p.name}
                    </h3>
                    
                    <p className="text-xs text-gray-500 mt-2 line-clamp-2 leading-relaxed">{p.description}</p>
                  </div>

                  {/* Pricing and Cart add */}
                  <div className="mt-5 pt-4 border-t border-gray-50 flex items-center justify-between">
                    <div>
                      <span className="text-lg font-extrabold text-blue-600">${p.price}</span>
                      <span className="text-[10px] text-emerald-600 font-semibold block">Free Shipping</span>
                    </div>

                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => navigate("product-details", p.id)}
                        className="p-2.5 rounded-xl border border-gray-200 text-gray-400 hover:text-blue-500 hover:bg-blue-50 transition-all cursor-pointer"
                        title="View details"
                      >
                        <ExternalLink className="h-4 w-4" />
                      </button>

                      <button
                        onClick={() => addToCart(p, 1)}
                        disabled={p.countInStock === 0}
                        className="bg-blue-600 hover:bg-blue-700 disabled:bg-gray-200 disabled:text-gray-400 text-white p-2.5 rounded-2xl active:scale-95 transition-all shadow-sm cursor-pointer"
                      >
                        <ShoppingCart className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
