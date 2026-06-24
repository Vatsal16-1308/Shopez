import React from "react";
import { useApp } from "../context/AppContext.tsx";
import { ShieldCheck, Truck, RotateCcw, Heart } from "lucide-react";

export const Footer: React.FC = () => {
  const { navigate } = useApp();

  return (
    <footer className="bg-gray-950/90 backdrop-blur-md text-gray-300 font-sans mt-auto border-t border-white/10">
      {/* Guarantees bar */}
      <div className="bg-blue-600/20 backdrop-blur-sm text-white py-8 border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-3 gap-6 text-center md:text-left">
          <div className="flex flex-col md:flex-row items-center md:items-start space-y-2 md:space-y-0 md:space-x-4">
            <div className="bg-white/10 p-3 rounded-2xl">
              <Truck className="h-6 w-6 text-white" />
            </div>
            <div>
              <h4 className="font-bold text-lg text-white">Free Expedited Shipping</h4>
              <p className="text-sm text-gray-400">Complementary shipping on all orders over $150</p>
            </div>
          </div>

          <div className="flex flex-col md:flex-row items-center md:items-start space-y-2 md:space-y-0 md:space-x-4">
            <div className="bg-white/10 p-3 rounded-2xl">
              <ShieldCheck className="h-6 w-6 text-white" />
            </div>
            <div>
              <h4 className="font-bold text-lg text-white">100% Secure Checkout</h4>
              <p className="text-sm text-gray-400">Advanced SSL/JWT-protected transaction protocols</p>
            </div>
          </div>

          <div className="flex flex-col md:flex-row items-center md:items-start space-y-2 md:space-y-0 md:space-x-4">
            <div className="bg-white/10 p-3 rounded-2xl">
              <RotateCcw className="h-6 w-6 text-white" />
            </div>
            <div>
              <h4 className="font-bold text-lg text-white">30-Day No-Hassle Returns</h4>
              <p className="text-sm text-gray-400">Simply initiate a return for a full direct refund</p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Footer Links */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 md:grid-cols-4 gap-8">
        <div>
          <span className="text-2xl font-black tracking-tight text-white">
            SHOP<span className="text-blue-500">EZ</span>
          </span>
          <p className="mt-4 text-sm text-gray-400 leading-relaxed">
            "Shop Smarter. Compare Better." Our platform simplifies shopping by letting you directly evaluate features, specifications, and costs side-by-side.
          </p>
        </div>

        <div>
          <h3 className="text-white text-sm font-bold tracking-wider uppercase mb-4">Quick Links</h3>
          <ul className="space-y-2.5 text-sm">
            <li><button onClick={() => navigate("home")} className="hover:text-blue-500 transition-colors">Home Landing</button></li>
            <li><button onClick={() => navigate("products")} className="hover:text-blue-500 transition-colors">All Products</button></li>
            <li><button onClick={() => navigate("compare")} className="hover:text-blue-500 transition-colors">Compare Board</button></li>
            <li><button onClick={() => navigate("wishlist")} className="hover:text-blue-500 transition-colors">Saved Wishlist</button></li>
          </ul>
        </div>

        <div>
          <h3 className="text-white text-sm font-bold tracking-wider uppercase mb-4">Customer Support</h3>
          <ul className="space-y-2.5 text-sm text-gray-400">
            <li><p>24/7 Helpline: 1-800-SHOPEZ</p></li>
            <li><p>support@shopez.com</p></li>
            <li><p>FAQs & Return Center</p></li>
            <li><p>Terms of Purchase</p></li>
          </ul>
        </div>

        <div>
          <h3 className="text-white text-sm font-bold tracking-wider uppercase mb-4">Educational Project</h3>
          <p className="text-xs text-gray-400 leading-relaxed">
            This e-commerce application is designed and built for an academic portfolio/internship showcase. It satisfies critical REST API paradigms, MVC routing, JWT session structures, and modular responsive design.
          </p>
        </div>
      </div>

      {/* Copyright Bar */}
      <div className="bg-gray-950/80 border-t border-gray-900 py-6 text-center text-xs text-gray-500">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between space-y-2 sm:space-y-0">
          <p>© {new Date().getFullYear()} SHOPEZ Inc. All rights reserved.</p>
          <p className="flex items-center">
            Crafted with <Heart className="h-3 w-3 text-rose-500 mx-1 fill-rose-500" /> for College/Internship Review.
          </p>
        </div>
      </div>
    </footer>
  );
};
