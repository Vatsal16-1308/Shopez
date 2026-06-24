import React from "react";
import { useApp } from "../context/AppContext.tsx";
import { Trash2, ShoppingBag, ArrowRight, ArrowLeft } from "lucide-react";

export const CartPage: React.FC = () => {
  const { 
    cart, 
    updateCartQty, 
    removeFromCart, 
    navigate 
  } = useApp();

  const subtotal = cart.reduce((acc, item) => acc + item.product.price * item.qty, 0);
  const itemsCount = cart.reduce((acc, item) => acc + item.qty, 0);
  const shipping = subtotal > 150 || subtotal === 0 ? 0 : 15;
  const tax = Number((subtotal * 0.08).toFixed(2));
  const total = subtotal + shipping + tax;

  return (
    <div className="font-sans text-gray-900 bg-transparent min-h-screen py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <h1 className="text-3xl font-extrabold tracking-tight text-gray-900 mb-8">My Shopping Cart</h1>

        {cart.length === 0 ? (
          <div className="glass-panel rounded-3xl p-12 text-center shadow-lg">
            <span className="text-4xl">🛒</span>
            <h3 className="font-extrabold text-xl text-gray-900 mt-4">Your Shopping Cart is Empty</h3>
            <p className="text-gray-500 text-sm mt-2 max-w-sm mx-auto">Looks like you haven't added anything yet. Explore our top brand smartphones and laptops to get started!</p>
            <button
              onClick={() => navigate("products")}
              className="mt-6 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-full px-6 py-2.5 text-sm transition-all shadow-md"
            >
              Browse Products
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
            
            {/* Left list of items */}
            <div className="lg:col-span-2 space-y-4">
              {cart.map((item) => (
                <div key={item.product.id} className="glass-card rounded-3xl p-5 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-5">
                  <div className="flex items-center space-x-4 w-full sm:w-auto">
                    <div className="h-20 w-20 bg-gray-50 rounded-2xl overflow-hidden shrink-0 border border-gray-50">
                      <img src={item.product.image} alt={item.product.name} className="h-full w-full object-cover" />
                    </div>
                    <div>
                      <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">{item.product.brand}</span>
                      <h3 
                        onClick={() => navigate("product-details", item.product.id)}
                        className="font-extrabold text-sm text-gray-950 mt-0.5 cursor-pointer hover:text-blue-600 line-clamp-1"
                      >
                        {item.product.name}
                      </h3>
                      <div className="flex items-center space-x-2 mt-1">
                        <span className="text-sm font-black text-blue-600">${item.product.price}</span>
                        {item.product.originalPrice > item.product.price && (
                          <span className="text-xs text-gray-400 line-through">${item.product.originalPrice}</span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between sm:justify-start gap-6 w-full sm:w-auto border-t sm:border-t-0 pt-3 sm:pt-0">
                    {/* Quantity selectors */}
                    <div className="flex items-center border border-gray-150 bg-gray-50 rounded-xl">
                      <button 
                        onClick={() => updateCartQty(item.product.id, item.qty - 1)}
                        className="px-3 py-1 font-bold text-gray-500 hover:text-blue-600"
                      >
                        -
                      </button>
                      <span className="px-3 text-xs font-bold text-gray-900">{item.qty}</span>
                      <button 
                        onClick={() => updateCartQty(item.product.id, item.qty + 1)}
                        className="px-3 py-1 font-bold text-gray-500 hover:text-blue-600"
                      >
                        +
                      </button>
                    </div>

                    <span className="font-extrabold text-sm text-gray-950 shrink-0 w-20 text-right">
                      ${Number((item.product.price * item.qty).toFixed(2))}
                    </span>

                    <button
                      onClick={() => removeFromCart(item.product.id)}
                      className="p-2 rounded-xl text-gray-400 hover:text-rose-500 hover:bg-rose-50 transition-all cursor-pointer"
                    >
                      <Trash2 className="h-4.5 w-4.5" />
                    </button>
                  </div>
                </div>
              ))}

              <button
                onClick={() => navigate("products")}
                className="inline-flex items-center text-sm font-semibold text-gray-500 hover:text-blue-600 transition-colors"
              >
                <ArrowLeft className="h-4 w-4 mr-1" />
                <span>Continue Shopping</span>
              </button>
            </div>

            {/* Right Invoice Box */}
            <div className="lg:col-span-1 glass-panel rounded-3xl p-6 shadow-md space-y-6">
              <h3 className="text-lg font-extrabold text-gray-900">Order Summary</h3>
              
              <div className="space-y-3.5 text-sm">
                <div className="flex justify-between font-medium">
                  <span className="text-gray-400">Subtotal ({itemsCount} item{itemsCount > 1 ? "s" : ""})</span>
                  <span className="text-gray-950 font-bold">${subtotal.toFixed(2)}</span>
                </div>

                <div className="flex justify-between font-medium">
                  <span className="text-gray-400">Shipping Fees</span>
                  <span className="text-gray-950 font-bold">
                    {shipping === 0 ? <span className="text-emerald-600 uppercase text-xs">Free</span> : `$${shipping}`}
                  </span>
                </div>

                <div className="flex justify-between font-medium">
                  <span className="text-gray-400">Estimated Sales Tax (8%)</span>
                  <span className="text-gray-950 font-bold">${tax}</span>
                </div>

                {shipping > 0 && (
                  <p className="text-[10px] text-blue-500 bg-blue-50/50 p-2.5 rounded-xl font-medium leading-relaxed">
                    💡 Save <strong>$15.00</strong> on shipping by adding just <strong>${(150 - subtotal).toFixed(2)}</strong> more to your cart!
                  </p>
                )}

                <div className="flex justify-between text-base font-extrabold pt-4 border-t border-gray-100">
                  <span className="text-gray-950">Grand Total</span>
                  <span className="text-blue-600 text-lg">${total.toFixed(2)}</span>
                </div>
              </div>

              <button
                onClick={() => navigate("checkout")}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-2xl py-3 px-6 transition-all shadow-md shadow-blue-100 flex items-center justify-center space-x-2"
              >
                <span>Proceed to Checkout</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
