import React, { useState, useEffect } from "react";
import { useApp } from "../context/AppContext.tsx";
import { Product } from "../types.ts";
import { ArrowRight, Sparkles, GitCompare, Star, Heart, ShoppingCart, ShieldCheck } from "lucide-react";

export const HomePage: React.FC = () => {
  const { 
    navigate, 
    addToCart, 
    toggleWishlist, 
    isInWishlist, 
    addToCompare, 
    isInCompare 
  } = useApp();

  const [featuredProducts, setFeaturedProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/products?limit=4")
      .then((res) => {
        if (res.ok) return res.json();
        throw new Error("Failed to load products");
      })
      .then((data) => {
        setFeaturedProducts(data.products || []);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Error fetching homepage products:", err);
        setLoading(false);
      });
  }, []);

  return (
    <div className="font-sans text-gray-900 bg-transparent min-h-screen">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-blue-900 via-blue-800 to-indigo-950 text-white py-16 sm:py-24">
        {/* Decorative Grid Lines */}
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#fff_1px,transparent_1px)] [background-size:20px_20px] pointer-events-none"></div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          {/* Hero text */}
          <div className="text-center lg:text-left space-y-6">
            <div className="inline-flex items-center space-x-1.5 bg-white/10 px-3.5 py-1.5 rounded-full text-xs font-semibold uppercase tracking-wider text-blue-200">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Unbeatable Tech Deals</span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-none text-white">
              Shop Smarter.<br />
              <span className="text-blue-400">Compare Better.</span>
            </h1>

            <p className="text-base sm:text-lg text-gray-200 max-w-lg mx-auto lg:mx-0 leading-relaxed">
              Tired of opening dozens of tabs to decide on the best electronics? SHOPEZ compiles critical specifications, prices, and ratings side-by-side so you get the ultimate value, guaranteed.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 pt-2">
              <button
                onClick={() => navigate("products")}
                className="w-full sm:w-auto bg-blue-500 hover:bg-blue-600 text-white font-semibold rounded-full py-3 px-8 transition-all hover:shadow-lg active:scale-95 flex items-center justify-center space-x-2 cursor-pointer"
              >
                <span>Browse Products</span>
                <ArrowRight className="h-4 w-4" />
              </button>

              <button
                onClick={() => navigate("compare")}
                className="w-full sm:w-auto bg-white/10 hover:bg-white/20 text-white border border-white/20 font-semibold rounded-full py-3 px-8 transition-all active:scale-95 flex items-center justify-center space-x-2 cursor-pointer"
              >
                <GitCompare className="h-4 w-4 text-blue-300" />
                <span>Product Compare</span>
              </button>
            </div>
          </div>

          {/* Visual Showcase (Mock mockup grid of features) */}
          <div className="relative mx-auto lg:mx-0 max-w-md lg:max-w-none w-full bg-white/5 backdrop-blur-md border border-white/10 rounded-3xl p-6 sm:p-8 shadow-2xl space-y-6">
            <div className="flex justify-between items-center border-b border-white/10 pb-4">
              <span className="font-bold text-sm tracking-widest text-blue-300 uppercase">Live Feature Highlights</span>
              <div className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse"></div>
            </div>

            <div className="grid grid-cols-1 gap-4">
              <div className="flex items-center space-x-4 bg-white/5 rounded-2xl p-4 border border-white/5">
                <div className="p-2.5 rounded-xl bg-blue-500/20 text-blue-300">
                  <GitCompare className="h-5 w-5" />
                </div>
                <div>
                  <h4 className="font-semibold text-sm text-white">Compare up to 3 Products</h4>
                  <p className="text-xs text-gray-300">Juxtapose features, materials, weights, and warranties instantly.</p>
                </div>
              </div>

              <div className="flex items-center space-x-4 bg-white/5 rounded-2xl p-4 border border-white/5">
                <div className="p-2.5 rounded-xl bg-rose-500/20 text-rose-300">
                  <Star className="h-5 w-5" />
                </div>
                <div>
                  <h4 className="font-semibold text-sm text-white">Real Customer Reviews</h4>
                  <p className="text-xs text-gray-300">Submit and read trusted feedback, average score aggregations.</p>
                </div>
              </div>

              <div className="flex items-center space-x-4 bg-white/5 rounded-2xl p-4 border border-white/5">
                <div className="p-2.5 rounded-xl bg-indigo-500/20 text-indigo-300">
                  <ShieldCheck className="h-5 w-5" />
                </div>
                <div>
                  <h4 className="font-semibold text-sm text-white">Advanced Management Portal</h4>
                  <p className="text-xs text-gray-300">Secure admin CRUD control to maintain products, stock, and orders.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Categories Grid */}
      <section className="py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center md:text-left mb-8 flex flex-col md:flex-row md:items-end justify-between">
          <div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight">Browse Premium Categories</h2>
            <p className="text-gray-500 text-sm mt-1">Explore our handpicked curation of elite tech hardware.</p>
          </div>
          <button
            onClick={() => navigate("products")}
            className="text-blue-600 hover:text-blue-700 font-semibold text-sm flex items-center justify-center mt-3 md:mt-0"
          >
            <span>View All Directory</span>
            <ArrowRight className="h-4 w-4 ml-1" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          <div
            onClick={() => {
              navigate("products");
              setTimeout(() => {
                const select = document.getElementById("category-filter-select") as HTMLSelectElement;
                if (select) {
                  select.value = "Smartphones";
                  select.dispatchEvent(new Event("change", { bubbles: true }));
                }
              }, 100);
            }}
            className="group glass-card glass-card-hover rounded-3xl p-6 cursor-pointer relative overflow-hidden"
          >
            <div className="absolute right-0 bottom-0 opacity-10 group-hover:scale-110 transition-transform duration-300">
              <img src="https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=300&q=80" alt="phones" className="h-28 w-28 object-contain" />
            </div>
            <h3 className="font-bold text-xl text-gray-950 group-hover:text-blue-600 transition-colors">Smartphones</h3>
            <p className="text-xs text-gray-500 mt-1 max-w-[180px]">Premium handheld powerhouses from Apple, Samsung, and Google.</p>
            <div className="mt-6 flex items-center text-xs font-bold text-blue-500">
              <span>Shop Smartphones</span>
              <ArrowRight className="h-3.5 w-3.5 ml-1 group-hover:translate-x-1 transition-transform" />
            </div>
          </div>

          <div
            onClick={() => {
              navigate("products");
              setTimeout(() => {
                const select = document.getElementById("category-filter-select") as HTMLSelectElement;
                if (select) {
                  select.value = "Laptops";
                  select.dispatchEvent(new Event("change", { bubbles: true }));
                }
              }, 100);
            }}
            className="group glass-card glass-card-hover rounded-3xl p-6 cursor-pointer relative overflow-hidden"
          >
            <div className="absolute right-0 bottom-0 opacity-10 group-hover:scale-110 transition-transform duration-300">
              <img src="https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=300&q=80" alt="laptops" className="h-28 w-28 object-contain" />
            </div>
            <h3 className="font-bold text-xl text-gray-950 group-hover:text-blue-600 transition-colors">Laptops</h3>
            <p className="text-xs text-gray-500 mt-1 max-w-[180px]">High performance rigs for creators, gamers, and professionals.</p>
            <div className="mt-6 flex items-center text-xs font-bold text-blue-500">
              <span>Shop Laptops</span>
              <ArrowRight className="h-3.5 w-3.5 ml-1 group-hover:translate-x-1 transition-transform" />
            </div>
          </div>

          <div
            onClick={() => {
              navigate("products");
              setTimeout(() => {
                const select = document.getElementById("category-filter-select") as HTMLSelectElement;
                if (select) {
                  select.value = "Audio";
                  select.dispatchEvent(new Event("change", { bubbles: true }));
                }
              }, 100);
            }}
            className="group glass-card glass-card-hover rounded-3xl p-6 cursor-pointer relative overflow-hidden"
          >
            <div className="absolute right-0 bottom-0 opacity-10 group-hover:scale-110 transition-transform duration-300">
              <img src="https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=300&q=80" alt="audio" className="h-28 w-28 object-contain" />
            </div>
            <h3 className="font-bold text-xl text-gray-950 group-hover:text-blue-600 transition-colors">Premium Audio</h3>
            <p className="text-xs text-gray-500 mt-1 max-w-[180px]">Immersive over-ear sound waves with ANC noise isolation.</p>
            <div className="mt-6 flex items-center text-xs font-bold text-blue-500">
              <span>Shop Audio Gear</span>
              <ArrowRight className="h-3.5 w-3.5 ml-1 group-hover:translate-x-1 transition-transform" />
            </div>
          </div>
        </div>
      </section>

      {/* Featured Products Section */}
      <section className="py-12 bg-transparent">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-3xl font-extrabold tracking-tight text-gray-900">Featured Prime Products</h2>
            <p className="text-sm text-gray-500 mt-2">Discover our top-tier devices optimized for specifications and comparison.</p>
          </div>

          {loading ? (
            <div className="flex justify-center items-center py-12">
              <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600"></div>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {featuredProducts.map((p) => {
                const isSaved = isInWishlist(p.id);
                const isComparing = isInCompare(p.id);

                return (
                  <div key={p.id} className="group glass-card glass-card-hover rounded-3xl transition-all flex flex-col overflow-hidden relative">
                    {/* Action badges */}
                    <div className="absolute top-4 right-4 z-10 flex flex-col space-y-2">
                      <button
                        onClick={() => toggleWishlist(p)}
                        className={`p-2.5 rounded-full shadow-md backdrop-blur-md border border-gray-100 transition-colors ${
                          isSaved ? "bg-rose-50 text-rose-500" : "bg-white text-gray-400 hover:text-rose-500"
                        }`}
                      >
                        <Heart className={`h-4.5 w-4.5 ${isSaved ? "fill-rose-500" : ""}`} />
                      </button>

                      <button
                        onClick={() => addToCompare(p)}
                        className={`p-2.5 rounded-full shadow-md backdrop-blur-md border border-gray-100 transition-colors ${
                          isComparing ? "bg-blue-50 text-blue-600" : "bg-white text-gray-400 hover:text-blue-500"
                        }`}
                        title="Add to Comparison"
                      >
                        <GitCompare className="h-4.5 w-4.5" />
                      </button>
                    </div>

                    {/* Image Area */}
                    <div className="h-48 w-full bg-gray-50 overflow-hidden relative cursor-pointer" onClick={() => navigate("product-details", p.id)}>
                      <img
                        src={p.image}
                        alt={p.name}
                        className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                      {p.countInStock <= 5 && p.countInStock > 0 && (
                        <span className="absolute bottom-3 left-3 bg-amber-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
                          Only {p.countInStock} Left
                        </span>
                      )}
                      {p.countInStock === 0 && (
                        <span className="absolute bottom-3 left-3 bg-rose-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
                          Out of Stock
                        </span>
                      )}
                    </div>

                    {/* Meta info */}
                    <div className="p-5 flex-1 flex flex-col justify-between">
                      <div>
                        <div className="flex items-center justify-between text-xs text-gray-400 font-medium">
                          <span>{p.brand}</span>
                          <span className="bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">{p.category}</span>
                        </div>

                        <h3
                          onClick={() => navigate("product-details", p.id)}
                          className="font-bold text-gray-900 mt-2 line-clamp-1 group-hover:text-blue-600 transition-colors text-base cursor-pointer"
                        >
                          {p.name}
                        </h3>

                        {/* Ratings */}
                        <div className="flex items-center space-x-1 mt-1.5">
                          <div className="flex items-center text-amber-400">
                            <Star className="h-3.5 w-3.5 fill-amber-400" />
                          </div>
                          <span className="text-xs font-bold text-gray-800">{p.rating}</span>
                          <span className="text-[11px] text-gray-400">({p.numReviews})</span>
                        </div>

                        <p className="text-xs text-gray-500 mt-2.5 line-clamp-2 leading-relaxed">{p.description}</p>
                      </div>

                      {/* Buy Action row */}
                      <div className="mt-5 pt-4 border-t border-gray-50 flex items-center justify-between">
                        <div>
                          <div className="flex items-baseline space-x-1.5">
                            <span className="text-lg font-extrabold text-blue-600">${p.price}</span>
                            {p.originalPrice > p.price && (
                              <span className="text-xs text-gray-400 line-through">${p.originalPrice}</span>
                            )}
                          </div>
                          <span className="text-[10px] text-emerald-600 font-semibold">Free Delivery</span>
                        </div>

                        <button
                          onClick={() => addToCart(p, 1)}
                          disabled={p.countInStock === 0}
                          className="bg-blue-600 hover:bg-blue-700 disabled:bg-gray-200 disabled:text-gray-400 text-white p-2.5 rounded-2xl active:scale-95 transition-all shadow-md shadow-blue-50 cursor-pointer"
                        >
                          <ShoppingCart className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* App Promo Banner */}
      <section className="py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-blue-50 rounded-3xl p-8 sm:p-12 relative overflow-hidden flex flex-col md:flex-row items-center justify-between border border-blue-100">
          <div className="max-w-md text-center md:text-left space-y-4">
            <h3 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight">Need a quick feature rundown?</h3>
            <p className="text-sm text-gray-600 leading-relaxed">
              Don't guess what specifications mean. Load any 3 smartphones, laptops, or audio sets into our Compare board to identify material quality, weights, or dimensions. Better specifications are highlighted automatically!
            </p>
            <button
              onClick={() => navigate("compare")}
              className="mt-2 inline-flex items-center justify-center bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-full px-6 py-2.5 text-sm transition-all shadow-md shadow-blue-100 active:scale-95"
            >
              <GitCompare className="h-4 w-4 mr-2" />
              Start Comparing
            </button>
          </div>

          <div className="mt-8 md:mt-0 flex space-x-4">
            <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-md transform rotate-2 hover:rotate-0 transition-transform">
              <span className="text-xs font-bold text-gray-400">Titanium vs Carbon</span>
              <p className="font-extrabold text-lg text-gray-900 mt-2">Materials</p>
            </div>
            <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-md transform -rotate-3 hover:rotate-0 transition-transform">
              <span className="text-xs font-bold text-emerald-600">Smart Highlight</span>
              <p className="font-extrabold text-lg text-blue-600 mt-2">Lowest Price</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
