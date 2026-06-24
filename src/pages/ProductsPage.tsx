import React, { useState, useEffect } from "react";
import { useApp } from "../context/AppContext.tsx";
import { Product } from "../types.ts";
import { Star, Heart, GitCompare, ShoppingCart, SlidersHorizontal, ArrowUpDown, ChevronLeft, ChevronRight } from "lucide-react";

export const ProductsPage: React.FC = () => {
  const { 
    navigate, 
    addToCart, 
    toggleWishlist, 
    isInWishlist, 
    addToCompare, 
    isInCompare,
    categories 
  } = useApp();

  const [products, setProducts] = useState<Product[]>([]);
  const [brands, setBrands] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  // Filter States
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [brand, setBrand] = useState("All");
  const [maxPrice, setMaxPrice] = useState(4000);
  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  // Fetch unique brands
  useEffect(() => {
    fetch("/api/products/brands")
      .then((res) => res.json())
      .then((data) => setBrands(data))
      .catch((err) => console.error("Error fetching brands:", err));
  }, []);

  // Fetch products with current filters
  useEffect(() => {
    setLoading(true);
    const query = new URLSearchParams({
      search,
      category,
      brand,
      minPrice: "0",
      maxPrice: String(maxPrice),
      sort,
      page: String(page),
      limit: "8"
    }).toString();

    fetch(`/api/products?${query}`)
      .then((res) => {
        if (res.ok) return res.json();
        throw new Error("Failed to load products");
      })
      .then((data) => {
        setProducts(data.products || []);
        setTotalPages(data.pages || 1);
        setPage(data.page || 1);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Error loading products:", err);
        setLoading(false);
      });
  }, [search, category, brand, maxPrice, sort, page]);

  const handleResetFilters = () => {
    setSearch("");
    setCategory("All");
    setBrand("All");
    setMaxPrice(4000);
    setSort("newest");
    setPage(1);
    
    // Reset inputs
    const sInput = document.getElementById("search-input-field") as HTMLInputElement;
    if (sInput) sInput.value = "";
  };

  return (
    <div className="font-sans text-gray-900 bg-transparent min-h-screen py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Top Header */}
        <div className="border-b border-gray-200/40 pb-5 mb-8 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight text-gray-900 font-sans">SHOPEZ Directory</h1>
            <p className="text-sm text-gray-500 mt-1">Filter, compare specifications, and complete your purchase securely.</p>
          </div>
          
          {/* Quick Search */}
          <div className="w-full md:max-w-xs relative">
            <input
              id="search-input-field"
              type="text"
              placeholder="Filter list by name..."
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              className="w-full glass-input rounded-2xl py-2 px-4 text-sm shadow-xs"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Left Filter Sidebar */}
          <div className="lg:col-span-1 glass-card rounded-3xl p-6 h-fit space-y-6 shadow-md">
            <div className="flex items-center justify-between pb-4 border-b border-gray-100">
              <span className="font-bold text-base flex items-center"><SlidersHorizontal className="h-4.5 w-4.5 mr-2 text-blue-500" /> Filter Options</span>
              <button onClick={handleResetFilters} className="text-xs text-blue-600 hover:text-blue-700 font-bold">Reset</button>
            </div>

            {/* Category selection */}
            <div>
              <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Category</label>
              <select
                id="category-filter-select"
                value={category}
                onChange={(e) => { setCategory(e.target.value); setPage(1); }}
                className="w-full glass-input rounded-xl py-2 px-3 text-sm"
              >
                <option value="All">All Categories</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.name}>{cat.name}</option>
                ))}
              </select>
            </div>

            {/* Brand selection */}
            <div>
              <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Brand</label>
              <select
                value={brand}
                onChange={(e) => { setBrand(e.target.value); setPage(1); }}
                className="w-full glass-input rounded-xl py-2 px-3 text-sm"
              >
                <option value="All">All Brands</option>
                {brands.map((br) => (
                  <option key={br} value={br}>{br}</option>
                ))}
              </select>
            </div>

            {/* Price range limit */}
            <div>
              <div className="flex justify-between text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">
                <span>Max Price</span>
                <span className="text-blue-600">${maxPrice}</span>
              </div>
              <input
                type="range"
                min="100"
                max="4000"
                step="50"
                value={maxPrice}
                onChange={(e) => { setMaxPrice(Number(e.target.value)); setPage(1); }}
                className="w-full h-1.5 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
              />
              <div className="flex justify-between text-[11px] text-gray-400 mt-1 font-medium">
                <span>$100</span>
                <span>$4000</span>
              </div>
            </div>

            {/* Sorting order */}
            <div>
              <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2 flex items-center"><ArrowUpDown className="h-3.5 w-3.5 mr-1" /> Sort By</label>
              <select
                value={sort}
                onChange={(e) => { setSort(e.target.value); setPage(1); }}
                className="w-full glass-input rounded-xl py-2 px-3 text-sm"
              >
                <option value="newest">Newest Arrivals</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="rating">Highest Rated</option>
              </select>
            </div>
          </div>

          {/* Right Product Grid */}
          <div className="lg:col-span-3 space-y-8">
            {loading ? (
              <div className="flex flex-col justify-center items-center py-24 space-y-4">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
                <span className="text-sm text-gray-500">Querying live inventory...</span>
              </div>
            ) : products.length === 0 ? (
              <div className="bg-white border border-gray-100 rounded-3xl p-12 text-center shadow-xs">
                <span className="text-4xl">🔍</span>
                <h3 className="font-extrabold text-xl text-gray-900 mt-4">No matching products</h3>
                <p className="text-gray-500 text-sm mt-2 max-w-sm mx-auto">Try refining your keyword query, relaxing your price budget slider, or selecting a broader category filter.</p>
                <button onClick={handleResetFilters} className="mt-5 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-full px-6 py-2.5 text-sm transition-all shadow-md">Reset Filter Criteria</button>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {products.map((p) => {
                    const isSaved = isInWishlist(p.id);
                    const isComparing = isInCompare(p.id);

                    return (
                      <div key={p.id} className="group glass-card glass-card-hover rounded-3xl transition-all flex flex-col overflow-hidden relative">
                        {/* Action buttons overlay */}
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
                            title="Compare specifications"
                          >
                            <GitCompare className="h-4.5 w-4.5" />
                          </button>
                        </div>

                        {/* Image */}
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
                              Out Of Stock
                            </span>
                          )}
                        </div>

                        {/* Info details */}
                        <div className="p-5 flex-1 flex flex-col justify-between">
                          <div>
                            <div className="flex items-center justify-between text-xs text-gray-400 font-semibold">
                              <span>{p.brand}</span>
                              <span className="bg-gray-100 text-gray-600 px-2.5 py-0.5 rounded-full">{p.category}</span>
                            </div>

                            <h3
                              onClick={() => navigate("product-details", p.id)}
                              className="font-bold text-gray-900 mt-2 line-clamp-1 group-hover:text-blue-600 transition-colors text-base cursor-pointer"
                            >
                              {p.name}
                            </h3>

                            {/* Ratings */}
                            <div className="flex items-center space-x-1 mt-1.5">
                              <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                              <span className="text-xs font-bold text-gray-800">{p.rating}</span>
                              <span className="text-[11px] text-gray-400">({p.numReviews})</span>
                            </div>

                            <p className="text-xs text-gray-500 mt-2.5 line-clamp-2 leading-relaxed">{p.description}</p>
                          </div>

                          {/* Price & Cart CTA */}
                          <div className="mt-5 pt-4 border-t border-gray-50 flex items-center justify-between">
                            <div>
                              <div className="flex items-baseline space-x-1.5">
                                <span className="text-lg font-extrabold text-blue-600">${p.price}</span>
                                {p.originalPrice > p.price && (
                                  <span className="text-xs text-gray-400 line-through">${p.originalPrice}</span>
                                )}
                              </div>
                              <span className="text-[10px] text-emerald-600 font-semibold">Free Shipping</span>
                            </div>

                            <button
                              onClick={() => addToCart(p, 1)}
                              disabled={p.countInStock === 0}
                              className="bg-blue-600 hover:bg-blue-700 disabled:bg-gray-200 disabled:text-gray-400 text-white p-2.5 rounded-2xl active:scale-95 transition-all shadow-sm"
                            >
                              <ShoppingCart className="h-4 w-4" />
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Pagination Controls */}
                {totalPages > 1 && (
                  <div className="flex items-center justify-center space-x-2 pt-4">
                    <button
                      onClick={() => setPage((p) => Math.max(1, p - 1))}
                      disabled={page === 1}
                      className="p-2 border border-gray-200 bg-white hover:bg-gray-50 rounded-xl disabled:opacity-40 disabled:hover:bg-white transition-colors"
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </button>
                    
                    {Array.from({ length: totalPages }).map((_, i) => (
                      <button
                        key={i}
                        onClick={() => setPage(i + 1)}
                        className={`px-3.5 py-1.5 rounded-xl text-sm font-semibold transition-colors ${
                          page === i + 1
                            ? "bg-blue-600 text-white"
                            : "border border-gray-200 bg-white hover:bg-gray-50 text-gray-700"
                        }`}
                      >
                        {i + 1}
                      </button>
                    ))}

                    <button
                      onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                      disabled={page === totalPages}
                      className="p-2 border border-gray-200 bg-white hover:bg-gray-50 rounded-xl disabled:opacity-40 disabled:hover:bg-white transition-colors"
                    >
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
