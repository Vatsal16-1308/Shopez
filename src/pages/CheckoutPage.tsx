import React, { useState } from "react";
import { useApp } from "../context/AppContext.tsx";
import { ShieldCheck, Loader2, ArrowRight, ArrowLeft, CheckCircle } from "lucide-react";

export const CheckoutPage: React.FC = () => {
  const { 
    cart, 
    currentUser, 
    token, 
    clearCart, 
    navigate, 
    triggerToast 
  } = useApp();

  // Address Form States
  const [address, setAddress] = useState("123 Innovation Drive");
  const [city, setCity] = useState("San Jose");
  const [postalCode, setPostalCode] = useState("95112");
  const [country, setCountry] = useState("United States");
  const [paymentMethod, setPaymentMethod] = useState("Credit Card");

  // Flow control states
  const [isProcessing, setIsProcessing] = useState(false);
  const [paymentStep, setPaymentStep] = useState<"form" | "paying" | "success">("form");
  const [statusText, setStatusText] = useState("");

  const subtotal = cart.reduce((acc, item) => acc + item.product.price * item.qty, 0);
  const shipping = subtotal > 150 || subtotal === 0 ? 0 : 15;
  const tax = Number((subtotal * 0.08).toFixed(2));
  const total = subtotal + shipping + tax;

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!currentUser || !token) {
      triggerToast("Please log in to finalize your checkout order.", "info");
      navigate("profile");
      return;
    }

    if (!address.trim() || !city.trim() || !postalCode.trim() || !country.trim()) {
      triggerToast("Please complete all shipping address fields.", "error");
      return;
    }

    // Begin animated payment gateway mock simulation
    setPaymentStep("paying");
    setIsProcessing(true);
    
    setStatusText("Contacting credit card issuer securely...");
    await new Promise((res) => setTimeout(res, 1200));

    setStatusText("Authorizing transaction funds ($" + total.toFixed(2) + ")...");
    await new Promise((res) => setTimeout(res, 1200));

    setStatusText("Saving transaction details to SHOPEZ database...");
    
    // Prepare API payload
    const orderItemsPayload = cart.map((item) => ({
      productId: item.product.id,
      name: item.product.name,
      qty: item.qty,
      price: item.product.price,
      image: item.product.image,
    }));

    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          orderItems: orderItemsPayload,
          shippingAddress: { address, city, postalCode, country },
          paymentMethod,
          itemsPrice: subtotal,
          taxPrice: tax,
          shippingPrice: shipping,
          totalPrice: total,
        }),
      });

      const orderData = await res.json();

      if (res.ok) {
        // Mock mark order as paid immediately since we did the simulation
        await fetch(`/api/orders/${orderData.id}/pay`, {
          method: "PUT",
          headers: { Authorization: `Bearer ${token}` }
        });

        setStatusText("Payment verified! Clearing shopping cart...");
        await new Promise((res) => setTimeout(res, 1000));
        
        clearCart();
        setPaymentStep("success");
      } else {
        triggerToast(orderData.message || "Failed to submit order", "error");
        setPaymentStep("form");
      }
    } catch (err) {
      console.error(err);
      triggerToast("An unexpected error occurred during database save.", "error");
      setPaymentStep("form");
    } finally {
      setIsProcessing(false);
    }
  };

  // Guard: User must be signed in to checkout
  if (!currentUser) {
    return (
      <div className="max-w-md mx-auto px-4 py-24 text-center space-y-6">
        <span className="text-4xl">🔐</span>
        <h2 className="text-2xl font-black text-gray-900 leading-tight">Authentication Required</h2>
        <p className="text-gray-500 text-sm leading-relaxed">
          SHOPEZ features secure JWT credential protection. Log in or create a student showcase account to complete your mock order immediately!
        </p>
        <button
          onClick={() => navigate("profile")}
          className="bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-full px-8 py-3 transition-all shadow-md cursor-pointer"
        >
          Proceed to Sign In screen
        </button>
      </div>
    );
  }

  // Guard: Cart must have items to checkout
  if (cart.length === 0 && paymentStep === "form") {
    return (
      <div className="max-w-md mx-auto px-4 py-24 text-center space-y-6">
        <span className="text-4xl">🛒</span>
        <h2 className="text-2xl font-black text-gray-900 leading-tight">Cart is Empty</h2>
        <p className="text-gray-500 text-sm leading-relaxed">
          You don't have any items pending inside your cart to process.
        </p>
        <button
          onClick={() => navigate("products")}
          className="bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-full px-8 py-3 transition-all shadow-md cursor-pointer"
        >
          Discover Prime Products
        </button>
      </div>
    );
  }

  return (
    <div className="font-sans text-gray-900 bg-transparent min-h-screen py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <h1 className="text-3xl font-extrabold tracking-tight text-gray-900 mb-8">Secure Checkout</h1>

        {paymentStep === "paying" && (
          <div className="glass-card rounded-3xl p-12 text-center shadow-md max-w-xl mx-auto space-y-6 my-12">
            <Loader2 className="h-12 w-12 text-blue-600 animate-spin mx-auto" />
            <h3 className="text-xl font-bold text-gray-950">Processing Secure Payment</h3>
            <p className="text-sm text-gray-500 font-semibold">{statusText}</p>
            <div className="flex items-center justify-center space-x-2 text-xs text-emerald-600 font-bold bg-emerald-50 py-2 px-4 rounded-full w-fit mx-auto">
              <ShieldCheck className="h-4 w-4" />
              <span>SSL Secure 256-Bit Protection</span>
            </div>
          </div>
        )}

        {paymentStep === "success" && (
          <div className="glass-panel rounded-3xl p-12 text-center shadow-md max-w-xl mx-auto space-y-6 my-12">
            <CheckCircle className="h-16 w-16 text-emerald-500 mx-auto animate-bounce" />
            <h3 className="text-2xl font-black text-gray-950">Mock Transaction Successful!</h3>
            <p className="text-sm text-gray-500 leading-relaxed max-w-sm mx-auto">
              Outstanding! Your order has been registered securely on the SHOPEZ database. The mock payment was verified and product inventory stock was decremented automatically.
            </p>
            
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
              <button
                onClick={() => navigate("orders")}
                className="w-full sm:w-auto bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-full py-2.5 px-6 text-sm transition-all shadow-md"
              >
                View My Order History
              </button>
              <button
                onClick={() => navigate("products")}
                className="w-full sm:w-auto bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold rounded-full py-2.5 px-6 text-sm transition-all"
              >
                Continue Shopping
              </button>
            </div>
          </div>
        )}

        {paymentStep === "form" && (
          <form onSubmit={handlePlaceOrder} className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
            
            {/* Left inputs details */}
            <div className="lg:col-span-2 space-y-6">
              
              {/* Shipping Form */}
              <div className="glass-card rounded-3xl p-6 shadow-md space-y-5">
                <h3 className="text-lg font-extrabold text-gray-950 border-b border-white/10 pb-2.5">1. Shipping Address</h3>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-1.5">Street Address</label>
                    <input
                      type="text"
                      required
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="e.g. 123 Main St"
                      className="w-full glass-input rounded-2xl py-2.5 px-4 text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-1.5">City</label>
                    <input
                      type="text"
                      required
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder="e.g. New York"
                      className="w-full glass-input rounded-2xl py-2.5 px-4 text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-1.5">Postal / ZIP Code</label>
                    <input
                      type="text"
                      required
                      value={postalCode}
                      onChange={(e) => setPostalCode(e.target.value)}
                      placeholder="e.g. 10001"
                      className="w-full glass-input rounded-2xl py-2.5 px-4 text-sm"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-1.5">Country</label>
                    <input
                      type="text"
                      required
                      value={country}
                      onChange={(e) => setCountry(e.target.value)}
                      placeholder="e.g. United States"
                      className="w-full glass-input rounded-2xl py-2.5 px-4 text-sm"
                    />
                  </div>
                </div>
              </div>

              {/* Payment Method Selector */}
              <div className="glass-panel rounded-3xl p-6 shadow-md space-y-4">
                <h3 className="text-lg font-extrabold text-gray-950 border-b border-white/10 pb-2.5">2. Payment Method</h3>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div
                    onClick={() => setPaymentMethod("Credit Card")}
                    className={`border rounded-2xl p-4 flex items-center space-x-3 cursor-pointer transition-all ${
                      paymentMethod === "Credit Card" ? "border-blue-500 bg-blue-50/20" : "border-gray-200 hover:bg-gray-50"
                    }`}
                  >
                    <input
                      type="radio"
                      name="payment"
                      checked={paymentMethod === "Credit Card"}
                      onChange={() => setPaymentMethod("Credit Card")}
                      className="accent-blue-600 h-4 w-4"
                    />
                    <div>
                      <span className="font-bold text-sm text-gray-950 block">Credit or Debit Card</span>
                      <span className="text-[10px] text-gray-400">Visa, MasterCard, Amex, Discover</span>
                    </div>
                  </div>

                  <div
                    onClick={() => setPaymentMethod("PayPal")}
                    className={`border rounded-2xl p-4 flex items-center space-x-3 cursor-pointer transition-all ${
                      paymentMethod === "PayPal" ? "border-blue-500 bg-blue-50/20" : "border-gray-200 hover:bg-gray-50"
                    }`}
                  >
                    <input
                      type="radio"
                      name="payment"
                      checked={paymentMethod === "PayPal"}
                      onChange={() => setPaymentMethod("PayPal")}
                      className="accent-blue-600 h-4 w-4"
                    />
                    <div>
                      <span className="font-bold text-sm text-gray-950 block">PayPal Secure Gateway</span>
                      <span className="text-[10px] text-gray-400">Instantly sign-in with PayPal login</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Review Products Panel */}
              <div className="glass-card rounded-3xl p-6 shadow-md space-y-4">
                <h3 className="text-lg font-extrabold text-gray-950 border-b border-white/10 pb-2.5">3. Review Items</h3>
                <div className="divide-y divide-gray-100 max-h-[300px] overflow-y-auto pr-2">
                  {cart.map((item) => (
                    <div key={item.product.id} className="py-3 flex items-center justify-between first:pt-0 last:pb-0">
                      <div className="flex items-center space-x-3">
                        <img src={item.product.image} className="h-10 w-10 rounded-lg object-cover" />
                        <div>
                          <span className="font-semibold text-xs text-gray-950 block max-w-xs truncate">{item.product.name}</span>
                          <span className="text-[10px] text-gray-400">Qty: {item.qty} units</span>
                        </div>
                      </div>
                      <span className="font-bold text-xs text-gray-950">${(item.product.price * item.qty).toFixed(2)}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Right Summary column */}
            <div className="lg:col-span-1 glass-panel rounded-3xl p-6 shadow-md space-y-6">
              <h3 className="text-lg font-extrabold text-gray-900">Order Totals</h3>
              
              <div className="space-y-3.5 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-400 font-medium">Items Subtotal</span>
                  <span className="text-gray-950 font-bold">${subtotal.toFixed(2)}</span>
                </div>

                <div className="flex justify-between">
                  <span className="text-gray-400 font-medium">Shipping & Handling</span>
                  <span className="text-gray-950 font-bold">{shipping === 0 ? "Free" : `$${shipping}`}</span>
                </div>

                <div className="flex justify-between">
                  <span className="text-gray-400 font-medium">Estimated Taxes (8%)</span>
                  <span className="text-gray-950 font-bold">${tax}</span>
                </div>

                <div className="flex justify-between text-base font-extrabold pt-4 border-t border-gray-100">
                  <span className="text-gray-950">Grand Order Total</span>
                  <span className="text-blue-600 text-lg">${total.toFixed(2)}</span>
                </div>
              </div>

              <button
                type="submit"
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-2xl py-3 px-6 transition-all shadow-md shadow-blue-50 flex items-center justify-center space-x-2 cursor-pointer"
              >
                <ShieldCheck className="h-5 w-5" />
                <span>Place Order & Verify Payment</span>
              </button>

              <button
                type="button"
                onClick={() => navigate("cart")}
                className="w-full text-center text-xs font-bold text-gray-500 hover:text-blue-600 transition-colors py-1 flex items-center justify-center"
              >
                <ArrowLeft className="h-3.5 w-3.5 mr-1" />
                <span>Return to Cart page</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
