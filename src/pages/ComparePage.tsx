import React, { useState, useEffect } from "react";
import { useApp } from "../context/AppContext.tsx";
import { Product } from "../types.ts";
import { Trash2, ShoppingCart, GitCompare, Star, CheckCircle, AlertTriangle } from "lucide-react";

export const ComparePage: React.FC = () => {
  const { 
    compareList, 
    removeFromCompare, 
    clearCompare, 
    addToCart,
    navigate 
  } = useApp();

  const [catalog, setCatalog] = useState<Product[]>([]);

  // Fetch full inventory to allow adding items directly on the comparison screen if slot is vacant
  useEffect(() => {
    fetch("/api/products?limit=20")
      .then((res) => res.json())
      .then((data) => {
        setCatalog(data.products || []);
      })
      .catch((err) => console.error(err));
  }, []);

  // Filter out products already in comparison
  const availableToSelect = catalog.filter(
    (item) => !compareList.some((p) => p.id === item.id)
  );

  // Helper calculation: Find lowest price to highlight
  const prices = compareList.map((p) => p.price);
  const lowestPrice = prices.length > 0 ? Math.min(...prices) : 0;

  // Helper calculation: Find highest rating to highlight
  const ratings = compareList.map((p) => p.rating);
  const highestRating = ratings.length > 0 ? Math.max(...ratings) : 0;

  return (
    <div className="font-sans text-gray-900 bg-transparent min-h-screen py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Page title */}
        <div className="border-b border-gray-200 pb-5 mb-8 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight text-gray-900">SHOPEZ Product Compare Board</h1>
            <p className="text-sm text-gray-500 mt-1">Directly analyze up to 3 products side-by-side to secure the ultimate technical value.</p>
          </div>

          {compareList.length > 0 && (
            <button
              onClick={clearCompare}
              className="inline-flex items-center text-xs font-bold text-rose-600 hover:text-rose-700 bg-rose-50 border border-rose-100 rounded-full py-2 px-5 transition-colors cursor-pointer"
            >
              <Trash2 className="h-4 w-4 mr-1.5" />
              Clear Comparison List
            </button>
          )}
        </div>

        {compareList.length === 0 ? (
          <div className="bg-white border border-gray-100 rounded-3xl p-12 text-center shadow-xs">
            <span className="text-4xl">📊</span>
            <h3 className="font-extrabold text-xl text-gray-900 mt-4">Your Comparison List is Empty</h3>
            <p className="text-gray-500 text-sm mt-2 max-w-sm mx-auto">
              Ready to verify options? Navigate to our shopping catalog and click the comparison icon (<GitCompare className="h-3 w-3 inline" />) on any product card!
            </p>
            <button
              onClick={() => navigate("products")}
              className="mt-6 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-full px-6 py-2.5 text-sm transition-all shadow-md"
            >
              Browse Catalog Directory
            </button>
          </div>
        ) : (
          <div className="space-y-8">
            
            {/* Vacant spot notification */}
            {compareList.length < 3 && (
              <div className="glass-card bg-blue-50/30 rounded-2xl p-4 flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
                <div className="flex items-center space-x-2 text-sm text-blue-800">
                  <CheckCircle className="h-5 w-5 text-blue-500" />
                  <span className="font-semibold">You have {3 - compareList.length} comparison spot{3 - compareList.length > 1 ? "s" : ""} left!</span>
                </div>
                
                {/* Fast Selector */}
                <div className="flex items-center space-x-2 w-full sm:w-auto max-w-xs">
                  <span className="text-xs text-gray-500 font-bold uppercase shrink-0">Quick Add:</span>
                  <select
                    onChange={(e) => {
                      const selectedId = e.target.value;
                      if (selectedId) {
                        const target = catalog.find((p) => p.id === selectedId);
                        if (target) {
                          // Trigger Context Action
                          const btn = document.getElementById(`add-compare-dummy-${selectedId}`) as HTMLButtonElement;
                          if (btn) btn.click();
                        }
                        e.target.value = "";
                      }
                    }}
                    className="w-full glass-input rounded-xl py-1.5 px-3 text-xs font-semibold"
                  >
                    <option value="">-- Choose a Product --</option>
                    {availableToSelect.map((p) => (
                      <option key={p.id} value={p.id}>[{p.brand}] {p.name}</option>
                    ))}
                  </select>
                </div>
              </div>
            )}

            {/* Hidden Add-compare triggers inside context to map selectors */}
            <div className="hidden">
              {catalog.map((p) => (
                <button 
                  key={p.id} 
                  id={`add-compare-dummy-${p.id}`} 
                  onClick={() => {
                    const { addToCompare } = useApp();
                    addToCompare(p);
                  }}
                />
              ))}
            </div>

            {/* Core Comparison Matrix */}
            <div className="glass-panel rounded-3xl shadow-lg overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left">
                  <thead>
                    <tr className="bg-white/30 border-b border-white/20 divide-x divide-white/10">
                      {/* Left Spec Header Column */}
                      <th className="p-6 text-xs font-bold text-gray-500 uppercase tracking-wider w-1/4">Specification Comparison</th>
                      
                      {/* Compared Products Columns */}
                      {compareList.map((p) => (
                        <th key={p.id} className="p-6 w-1/4 relative">
                          <button
                            onClick={() => removeFromCompare(p.id)}
                            className="absolute top-4 right-4 text-gray-400 hover:text-rose-500 transition-colors p-1 cursor-pointer"
                            title="Remove from comparison"
                          >
                            <Trash2 className="h-4.5 w-4.5" />
                          </button>
                          
                          <div className="space-y-4 pt-2">
                            <div className="h-32 w-full bg-white/40 rounded-xl overflow-hidden shadow-2xs">
                              <img src={p.image} alt={p.name} className="h-full w-full object-contain mx-auto" />
                            </div>
                            <div>
                              <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">{p.brand}</span>
                              <h3 
                                onClick={() => navigate("product-details", p.id)}
                                className="font-extrabold text-sm text-gray-950 mt-1 cursor-pointer hover:text-blue-600 line-clamp-1"
                              >
                                {p.name}
                              </h3>
                            </div>
                          </div>
                        </th>
                      ))}

                      {/* Fill empty spots inside Table head if less than 3 */}
                      {compareList.length < 3 && Array.from({ length: 3 - compareList.length }).map((_, i) => (
                        <th key={i} className="p-6 w-1/4 bg-white/10">
                          <div className="h-36 flex flex-col items-center justify-center border-2 border-dashed border-gray-200/40 rounded-2xl text-center p-4">
                            <span className="text-lg text-gray-400 font-bold">Slot Vacant</span>
                            <p className="text-[10px] text-gray-400 mt-1">Ready for product evaluation</p>
                          </div>
                        </th>
                      ))}
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-gray-100 text-sm">
                    {/* Price Row */}
                    <tr className="divide-x divide-gray-100">
                      <td className="p-5 font-bold text-gray-500 bg-gray-50/30">Price</td>
                      {compareList.map((p) => {
                        const isLowest = p.price === lowestPrice && compareList.length > 1;
                        return (
                          <td key={p.id} className="p-5">
                            <div className="flex items-center justify-between">
                              <span className={`font-black text-base ${isLowest ? "text-emerald-600" : "text-gray-950"}`}>
                                ${p.price}
                              </span>
                              {isLowest && (
                                <span className="bg-emerald-50 text-emerald-700 text-[10px] font-extrabold px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                                  Best Deal
                                </span>
                              )}
                            </div>
                          </td>
                        );
                      })}
                      {compareList.length < 3 && Array.from({ length: 3 - compareList.length }).map((_, i) => (
                        <td key={i} className="p-5 bg-gray-50/10"></td>
                      ))}
                    </tr>

                    {/* Customer Rating Row */}
                    <tr className="divide-x divide-gray-100">
                      <td className="p-5 font-bold text-gray-500 bg-gray-50/30">Customer Rating</td>
                      {compareList.map((p) => {
                        const isHighest = p.rating === highestRating && compareList.length > 1;
                        return (
                          <td key={p.id} className={`p-5 ${isHighest ? "bg-amber-50/20" : ""}`}>
                            <div className="flex items-center justify-between">
                              <div className="flex items-center space-x-1.5">
                                <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                                <span className="font-extrabold text-gray-950">{p.rating}</span>
                                <span className="text-xs text-gray-400">({p.numReviews})</span>
                              </div>
                              {isHighest && (
                                <span className="bg-amber-100 text-amber-800 text-[10px] font-extrabold px-2 py-0.5 rounded-full uppercase">
                                  Top Rated
                                </span>
                              )}
                            </div>
                          </td>
                        );
                      })}
                      {compareList.length < 3 && Array.from({ length: 3 - compareList.length }).map((_, i) => (
                        <td key={i} className="p-5 bg-gray-50/10"></td>
                      ))}
                    </tr>

                    {/* Brand Row */}
                    <tr className="divide-x divide-gray-100">
                      <td className="p-5 font-bold text-gray-500 bg-gray-50/30">Brand / Manufacturer</td>
                      {compareList.map((p) => (
                        <td key={p.id} className="p-5 font-semibold text-gray-800">{p.brand}</td>
                      ))}
                      {compareList.length < 3 && Array.from({ length: 3 - compareList.length }).map((_, i) => (
                        <td key={i} className="p-5 bg-gray-50/10"></td>
                      ))}
                    </tr>

                    {/* Category Classification Row */}
                    <tr className="divide-x divide-gray-100">
                      <td className="p-5 font-bold text-gray-500 bg-gray-50/30">Category</td>
                      {compareList.map((p) => (
                        <td key={p.id} className="p-5">
                          <span className="bg-gray-100 text-gray-700 text-xs font-semibold px-2.5 py-0.5 rounded-full">
                            {p.category}
                          </span>
                        </td>
                      ))}
                      {compareList.length < 3 && Array.from({ length: 3 - compareList.length }).map((_, i) => (
                        <td key={i} className="p-5 bg-gray-50/10"></td>
                      ))}
                    </tr>

                    {/* Weight Row */}
                    <tr className="divide-x divide-gray-100">
                      <td className="p-5 font-bold text-gray-500 bg-gray-50/30">Product Weight</td>
                      {compareList.map((p) => (
                        <td key={p.id} className="p-5 text-gray-700 font-medium">{p.spec_weight}</td>
                      ))}
                      {compareList.length < 3 && Array.from({ length: 3 - compareList.length }).map((_, i) => (
                        <td key={i} className="p-5 bg-gray-50/10"></td>
                      ))}
                    </tr>

                    {/* Dimensions Row */}
                    <tr className="divide-x divide-gray-100">
                      <td className="p-5 font-bold text-gray-500 bg-gray-50/30">Physical Dimensions</td>
                      {compareList.map((p) => (
                        <td key={p.id} className="p-5 text-gray-700 font-medium leading-relaxed">{p.spec_dimensions}</td>
                      ))}
                      {compareList.length < 3 && Array.from({ length: 3 - compareList.length }).map((_, i) => (
                        <td key={i} className="p-5 bg-gray-50/10"></td>
                      ))}
                    </tr>

                    {/* Material Quality Row */}
                    <tr className="divide-x divide-gray-100">
                      <td className="p-5 font-bold text-gray-500 bg-gray-50/30">Build Materials</td>
                      {compareList.map((p) => (
                        <td key={p.id} className="p-5 text-gray-700 font-medium leading-relaxed">{p.spec_material}</td>
                      ))}
                      {compareList.length < 3 && Array.from({ length: 3 - compareList.length }).map((_, i) => (
                        <td key={i} className="p-5 bg-gray-50/10"></td>
                      ))}
                    </tr>

                    {/* Warranty Term Row */}
                    <tr className="divide-x divide-gray-100">
                      <td className="p-5 font-bold text-gray-500 bg-gray-50/30">Warranty Term</td>
                      {compareList.map((p) => (
                        <td key={p.id} className="p-5 text-gray-700 font-medium">{p.spec_warranty}</td>
                      ))}
                      {compareList.length < 3 && Array.from({ length: 3 - compareList.length }).map((_, i) => (
                        <td key={i} className="p-5 bg-gray-50/10"></td>
                      ))}
                    </tr>

                    {/* Availability Row */}
                    <tr className="divide-x divide-gray-100">
                      <td className="p-5 font-bold text-gray-500 bg-gray-50/30">Stock Availability</td>
                      {compareList.map((p) => (
                        <td key={p.id} className="p-5">
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold ${
                            p.countInStock > 0 ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-700"
                          }`}>
                            {p.countInStock > 0 ? "In Stock" : "Sold Out"}
                          </span>
                        </td>
                      ))}
                      {compareList.length < 3 && Array.from({ length: 3 - compareList.length }).map((_, i) => (
                        <td key={i} className="p-5 bg-gray-50/10"></td>
                      ))}
                    </tr>

                    {/* Description Row */}
                    <tr className="divide-x divide-gray-100">
                      <td className="p-5 font-bold text-gray-500 bg-gray-50/30">Description Overview</td>
                      {compareList.map((p) => (
                        <td key={p.id} className="p-5 text-gray-500 text-xs leading-relaxed max-w-[240px] truncate-3-lines">
                          {p.description}
                        </td>
                      ))}
                      {compareList.length < 3 && Array.from({ length: 3 - compareList.length }).map((_, i) => (
                        <td key={i} className="p-5 bg-gray-50/10"></td>
                      ))}
                    </tr>

                    {/* Direct Buy Trigger Row */}
                    <tr className="divide-x divide-gray-100">
                      <td className="p-5 bg-gray-50/50"></td>
                      {compareList.map((p) => (
                        <td key={p.id} className="p-5 text-center">
                          <button
                            onClick={() => addToCart(p, 1)}
                            disabled={p.countInStock === 0}
                            className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-100 disabled:text-gray-400 text-white font-bold py-2.5 px-4 rounded-xl text-xs transition-all shadow-sm flex items-center justify-center space-x-1"
                          >
                            <ShoppingCart className="h-3.5 w-3.5" />
                            <span>Add to Cart</span>
                          </button>
                        </td>
                      ))}
                      {compareList.length < 3 && Array.from({ length: 3 - compareList.length }).map((_, i) => (
                        <td key={i} className="p-5 bg-gray-50/10"></td>
                      ))}
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
