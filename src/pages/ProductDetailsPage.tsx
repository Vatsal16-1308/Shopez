import React, { useState, useEffect } from "react";
import { useApp } from "../context/AppContext.tsx";
import { Product, Review } from "../types.ts";
import { Star, Heart, GitCompare, ShoppingCart, ShieldCheck, ChevronLeft, Calendar } from "lucide-react";

export const ProductDetailsPage: React.FC = () => {
  const { 
    selectedProductId, 
    navigate, 
    addToCart, 
    toggleWishlist, 
    isInWishlist, 
    addToCompare, 
    isInCompare,
    currentUser,
    token,
    triggerToast 
  } = useApp();

  const [product, setProduct] = useState<Product | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Local Actions states
  const [qty, setQty] = useState(1);
  const [ratingInput, setRatingInput] = useState(5);
  const [commentInput, setCommentInput] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);

  const fetchProductDetails = () => {
    if (!selectedProductId) return;
    setLoading(true);
    fetch(`/api/products/${selectedProductId}`)
      .then((res) => {
        if (res.ok) return res.json();
        throw new Error("Product details fetch failed");
      })
      .then((data) => {
        setProduct(data);
        setReviews(data.reviews || []);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Error fetching product details:", err);
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchProductDetails();
  }, [selectedProductId]);

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser || !token) {
      triggerToast("Please log in to submit a review.", "info");
      return;
    }
    if (!commentInput.trim()) {
      triggerToast("Review text cannot be empty.", "error");
      return;
    }

    setSubmittingReview(true);
    try {
      const res = await fetch(`/api/products/${selectedProductId}/reviews`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ rating: ratingInput, comment: commentInput })
      });

      const data = await res.json();
      if (res.ok) {
        triggerToast("Review posted successfully!", "success");
        setCommentInput("");
        setRatingInput(5);
        fetchProductDetails(); // Reload data
      } else {
        triggerToast(data.message || "Failed to submit review", "error");
      }
    } catch (err) {
      console.error(err);
      triggerToast("An error occurred while posting your review.", "error");
    } finally {
      setSubmittingReview(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col justify-center items-center py-32 space-y-3 bg-gray-50 min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        <p className="text-sm text-gray-500 font-medium">Assembling product data sheet...</p>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-24 text-center">
        <span className="text-4xl">⚠️</span>
        <h2 className="text-2xl font-black mt-4">Product Not Found</h2>
        <p className="text-gray-500 mt-2">The selected product data is unavailable or has been removed from inventory.</p>
        <button onClick={() => navigate("products")} className="mt-6 bg-blue-600 hover:bg-blue-700 text-white rounded-full px-6 py-2">Return to Catalog</button>
      </div>
    );
  }

  const isSaved = isInWishlist(product.id);
  const isComparing = isInCompare(product.id);

  return (
    <div className="font-sans text-gray-900 bg-transparent min-h-screen py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Back Button */}
        <button 
          onClick={() => navigate("products")}
          className="inline-flex items-center text-sm font-semibold text-gray-500 hover:text-blue-600 transition-colors mb-6 cursor-pointer"
        >
          <ChevronLeft className="h-4 w-4 mr-1" />
          <span>Back to SHOPEZ Catalog</span>
        </button>

        {/* Hero Grid of Product */}
        <div className="glass-card rounded-3xl p-6 sm:p-10 shadow-md grid grid-cols-1 lg:grid-cols-2 gap-10 items-start mb-10">
          
          {/* Left image showcase */}
          <div className="space-y-4">
            <div className="bg-gray-50 rounded-2xl overflow-hidden border border-gray-100 aspect-square max-h-[500px]">
              <img 
                src={product.image} 
                alt={product.name} 
                className="w-full h-full object-cover"
              />
            </div>
            
            {/* Action tags */}
            <div className="flex space-x-4">
              <button
                onClick={() => toggleWishlist(product)}
                className={`flex-1 inline-flex items-center justify-center space-x-2 border rounded-2xl py-3 px-4 font-semibold text-sm transition-all ${
                  isSaved 
                    ? "bg-rose-50 border-rose-200 text-rose-600" 
                    : "bg-white border-gray-200 text-gray-600 hover:bg-gray-50"
                }`}
              >
                <Heart className={`h-4.5 w-4.5 ${isSaved ? "fill-rose-500" : ""}`} />
                <span>{isSaved ? "Saved to Wishlist" : "Save to Wishlist"}</span>
              </button>

              <button
                onClick={() => addToCompare(product)}
                className={`flex-1 inline-flex items-center justify-center space-x-2 border rounded-2xl py-3 px-4 font-semibold text-sm transition-all ${
                  isComparing 
                    ? "bg-blue-50 border-blue-200 text-blue-600" 
                    : "bg-white border-gray-200 text-gray-600 hover:bg-gray-50"
                }`}
              >
                <GitCompare className="h-4.5 w-4.5" />
                <span>{isComparing ? "In Comparison Board" : "Compare Specs"}</span>
              </button>
            </div>
          </div>

          {/* Right summary info */}
          <div className="space-y-6">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm font-bold text-blue-600 tracking-wider uppercase">{product.brand}</span>
                <span className="bg-blue-50 text-blue-700 text-xs font-bold px-3 py-1 rounded-full">{product.category}</span>
              </div>
              <h1 className="text-3xl sm:text-4xl font-extrabold text-gray-900 tracking-tight leading-tight">{product.name}</h1>
              
              {/* Ratings and Reviews counts */}
              <div className="flex items-center space-x-2 mt-2">
                <div className="flex items-center text-amber-400">
                  <Star className="h-4.5 w-4.5 fill-amber-400" />
                </div>
                <span className="text-sm font-black text-gray-800">{product.rating || "No rating"}</span>
                <span className="text-xs text-gray-400">({product.numReviews} Verified Reviews)</span>
              </div>
            </div>

            <div className="py-4 border-y border-gray-100 flex items-center justify-between">
              <div>
                <span className="text-gray-400 text-xs font-bold uppercase block">Deal Cost</span>
                <div className="flex items-baseline space-x-2 mt-1">
                  <span className="text-3xl font-black text-blue-600">${product.price}</span>
                  {product.originalPrice > product.price && (
                    <span className="text-sm text-gray-400 line-through font-semibold">${product.originalPrice}</span>
                  )}
                </div>
              </div>

              <div>
                <span className="text-gray-400 text-xs font-bold uppercase block">Availability</span>
                <div className="mt-1 flex items-center space-x-1.5">
                  <span className={`inline-block h-2 w-2 rounded-full ${product.countInStock > 0 ? "bg-emerald-400 animate-pulse" : "bg-rose-400"}`}></span>
                  <span className={`text-sm font-bold ${product.countInStock > 0 ? "text-emerald-600" : "text-rose-500"}`}>
                    {product.countInStock > 0 ? `In Stock (${product.countInStock} units)` : "Sold Out"}
                  </span>
                </div>
              </div>
            </div>

            <div>
              <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-2">Description</h3>
              <p className="text-sm text-gray-600 leading-relaxed">{product.description}</p>
            </div>

            {/* Direct purchase action section */}
            {product.countInStock > 0 && (
              <div className="glass-panel bg-gray-50/20 rounded-2xl p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold text-gray-700">Select Purchase Quantity:</span>
                  
                  <div className="flex items-center border border-gray-200 bg-white rounded-xl">
                    <button 
                      onClick={() => setQty((q) => Math.max(1, q - 1))}
                      className="px-3.5 py-1.5 text-gray-500 hover:text-blue-600 font-bold"
                    >
                      -
                    </button>
                    <span className="px-4 font-bold text-sm text-gray-950">{qty}</span>
                    <button 
                      onClick={() => setQty((q) => Math.min(product.countInStock, q + 1))}
                      className="px-3.5 py-1.5 text-gray-500 hover:text-blue-600 font-bold"
                    >
                      +
                    </button>
                  </div>
                </div>

                <button
                  onClick={() => addToCart(product, qty)}
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-2xl py-3 px-6 transition-all shadow-md shadow-blue-100 flex items-center justify-center space-x-2"
                >
                  <ShoppingCart className="h-5 w-5" />
                  <span>Add {qty} Item{qty > 1 ? "s" : ""} to Shopping Cart</span>
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Specifications Bento Box */}
        <div className="glass-card rounded-3xl p-6 sm:p-10 shadow-md mb-10">
          <h2 className="text-2xl font-extrabold tracking-tight text-gray-900 mb-6">Technical Product Specifications</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-4 text-sm">
            <div className="flex justify-between py-3 border-b border-gray-50">
              <span className="text-gray-400 font-medium">Manufacturer / Brand</span>
              <span className="font-bold text-gray-950">{product.spec_brand}</span>
            </div>

            <div className="flex justify-between py-3 border-b border-gray-50">
              <span className="text-gray-400 font-medium">Item Category Classification</span>
              <span className="font-bold text-gray-950">{product.spec_category}</span>
            </div>

            <div className="flex justify-between py-3 border-b border-gray-50">
              <span className="text-gray-400 font-medium">Materials & Finish Quality</span>
              <span className="font-bold text-gray-950">{product.spec_material}</span>
            </div>

            <div className="flex justify-between py-3 border-b border-gray-50">
              <span className="text-gray-400 font-medium">Item Weight</span>
              <span className="font-bold text-gray-950">{product.spec_weight}</span>
            </div>

            <div className="flex justify-between py-3 border-b border-gray-50">
              <span className="text-gray-400 font-medium">Dimensions (L x W x H)</span>
              <span className="font-bold text-gray-950">{product.spec_dimensions}</span>
            </div>

            <div className="flex justify-between py-3 border-b border-gray-50">
              <span className="text-gray-400 font-medium">Manufacturer's Warranty</span>
              <span className="font-bold text-gray-950">{product.spec_warranty}</span>
            </div>

            <div className="md:col-span-2 flex flex-col py-3 border-b border-gray-50 space-y-2">
              <span className="text-gray-400 font-medium">Prime Highlight Features</span>
              <span className="font-semibold text-gray-700 leading-relaxed">{product.spec_features}</span>
            </div>
          </div>
        </div>

        {/* Reviews Sub-System Panel */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10 items-start">
          
          {/* Form to submit review */}
          <div className="lg:col-span-1 glass-panel rounded-3xl p-6 shadow-md">
            <h3 className="text-lg font-extrabold text-gray-950 mb-4">Post a Product Review</h3>
            
            {currentUser ? (
              <form onSubmit={handleReviewSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">My Score Rating</label>
                  <div className="flex items-center space-x-1.5">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setRatingInput(star)}
                        className="p-1 focus:outline-none"
                      >
                        <Star className={`h-6 w-6 transition-colors ${
                          star <= ratingInput ? "text-amber-400 fill-amber-400" : "text-gray-200"
                        }`} />
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">My Comments</label>
                  <textarea
                    rows={4}
                    value={commentInput}
                    onChange={(e) => setCommentInput(e.target.value)}
                    placeholder="Share details regarding build quality, specifications comparison, or shipment..."
                    className="w-full bg-gray-50 border border-gray-200 rounded-2xl p-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  ></textarea>
                </div>

                <button
                  type="submit"
                  disabled={submittingReview}
                  className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-bold py-2.5 rounded-2xl text-sm transition-all shadow-sm"
                >
                  {submittingReview ? "Posting feedback..." : "Submit Verified Review"}
                </button>
              </form>
            ) : (
              <div className="text-center py-4 space-y-3">
                <p className="text-xs text-gray-500 font-medium">Please sign in to submit verified purchase feedback.</p>
                <button 
                  onClick={() => navigate("profile")}
                  className="bg-blue-50 text-blue-600 border border-blue-100 text-xs font-bold rounded-full py-2 px-5 hover:bg-blue-100 transition-all"
                >
                  Go to Login Screen
                </button>
              </div>
            )}
          </div>

          {/* List of customer reviews */}
          <div className="lg:col-span-2 glass-card rounded-3xl p-6 sm:p-8 shadow-sm space-y-6">
            <h3 className="text-lg font-extrabold text-gray-950">Verified Customer Reviews ({reviews.length})</h3>
            
            {reviews.length === 0 ? (
              <div className="text-center py-10">
                <span className="text-3xl text-gray-300">💬</span>
                <p className="text-gray-400 text-sm mt-3 font-medium">Be the first to submit feedback on this device!</p>
              </div>
            ) : (
              <div className="divide-y divide-gray-100 max-h-[500px] overflow-y-auto pr-2">
                {reviews.map((rev) => (
                  <div key={rev.id} className="py-5 first:pt-0 last:pb-0 space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <div className="h-8 w-8 rounded-full bg-blue-100 text-blue-600 font-bold text-xs uppercase flex items-center justify-center">
                          {rev.userName.charAt(0)}
                        </div>
                        <div>
                          <span className="font-bold text-sm text-gray-950 block">{rev.userName}</span>
                          <span className="text-[10px] text-gray-400 flex items-center mt-0.5"><Calendar className="h-3 w-3 mr-1" /> {rev.createdAt.substring(0, 10)}</span>
                        </div>
                      </div>

                      {/* Score rating */}
                      <div className="flex items-center space-x-1 bg-amber-50 border border-amber-100 rounded-full px-2.5 py-0.5">
                        <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                        <span className="text-xs font-bold text-amber-800">{rev.rating}</span>
                      </div>
                    </div>

                    <p className="text-xs sm:text-sm text-gray-600 pl-10 leading-relaxed font-medium">{rev.comment}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
};
