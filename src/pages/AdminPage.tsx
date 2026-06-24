import React, { useState, useEffect } from "react";
import { useApp } from "../context/AppContext.tsx";
import { DashboardStats, Product, Category, Order, User } from "../types.ts";
import { 
  TrendingUp, 
  ShoppingBag, 
  Users, 
  Layers, 
  PlusCircle, 
  Edit3, 
  Trash2, 
  CheckCircle, 
  ShieldAlert, 
  Loader2, 
  BarChart4, 
  Wrench,
  DollarSign,
  Truck
} from "lucide-react";

export const AdminPage: React.FC = () => {
  const { 
    currentUser, 
    token, 
    categories, 
    fetchCategories, 
    triggerToast,
    navigate 
  } = useApp();

  // Selected tab
  const [activeTab, setActiveTab] = useState<"dashboard" | "products" | "categories" | "orders" | "users">("dashboard");

  // Core Data Lists
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [productList, setProductList] = useState<Product[]>([]);
  const [userList, setUserList] = useState<any[]>([]);
  const [orderList, setOrderList] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  // Forms control states
  const [showProductForm, setShowProductForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [productForm, setProductForm] = useState({
    name: "",
    price: 0,
    originalPrice: 0,
    description: "",
    brand: "",
    category: "",
    image: "",
    countInStock: 10,
    spec_material: "",
    spec_weight: "",
    spec_dimensions: "",
    spec_warranty: "",
    spec_features: "",
  });

  const [showCategoryForm, setShowCategoryForm] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [categoryForm, setCategoryForm] = useState({
    name: "",
    description: ""
  });

  // Load backend statistics
  const loadAdminData = async () => {
    if (!token) return;
    setLoading(true);
    try {
      // 1. Fetch Stats
      const statsRes = await fetch("/api/admin/dashboard-stats", {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (statsRes.ok) {
        const statsData = await statsRes.json();
        setStats(statsData);
        setUserList(statsData.recentUsers || []);
      }

      // 2. Fetch Products
      const prodRes = await fetch("/api/products?limit=100");
      if (prodRes.ok) {
        const prodData = await prodRes.json();
        setProductList(prodData.products || []);
      }

      // 3. Fetch Site Orders
      const orderRes = await fetch("/api/orders", {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (orderRes.ok) {
        const orderData = await orderRes.json();
        setOrderList(orderData);
      }

      // 4. Fetch Users list explicitly
      const userRes = await fetch("/api/admin/users", {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (userRes.ok) {
        const userData = await userRes.json();
        setUserList(userData);
      }

    } catch (err) {
      console.error(err);
      triggerToast("Error assembling administrative telemetry data.", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAdminData();
  }, [token, activeTab]);

  // Product CRUD
  const handleProductSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;

    const isEdit = !!editingProduct;
    const endpoint = isEdit ? `/api/products/${editingProduct.id}` : "/api/products";
    const method = isEdit ? "PUT" : "POST";

    try {
      const res = await fetch(endpoint, {
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(productForm)
      });

      if (res.ok) {
        triggerToast(`Product ${isEdit ? "updated" : "created"} successfully!`, "success");
        setShowProductForm(false);
        setEditingProduct(null);
        // Reset form
        setProductForm({
          name: "", price: 0, originalPrice: 0, description: "", brand: "", category: categories[0]?.name || "Smartphones",
          image: "", countInStock: 10, spec_material: "", spec_weight: "", spec_dimensions: "", spec_warranty: "", spec_features: ""
        });
        loadAdminData();
      } else {
        const errData = await res.json();
        triggerToast(errData.message || "Failed to process product submit", "error");
      }
    } catch (err) {
      console.error(err);
      triggerToast("Network transmission error during submit.", "error");
    }
  };

  const handleEditProductClick = (p: Product) => {
    setEditingProduct(p);
    setProductForm({
      name: p.name,
      price: p.price,
      originalPrice: p.originalPrice,
      description: p.description,
      brand: p.brand,
      category: p.category,
      image: p.image,
      countInStock: p.countInStock,
      spec_material: p.spec_material || "",
      spec_weight: p.spec_weight || "",
      spec_dimensions: p.spec_dimensions || "",
      spec_warranty: p.spec_warranty || "",
      spec_features: p.spec_features || "",
    });
    setShowProductForm(true);
  };

  const handleDeleteProduct = async (id: string) => {
    if (!token) return;
    if (!window.confirm("Are you sure you want to delete this product?")) return;

    try {
      const res = await fetch(`/api/products/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        triggerToast("Product removed successfully.", "info");
        loadAdminData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Category CRUD
  const handleCategorySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;

    const isEdit = !!editingCategory;
    const endpoint = isEdit ? `/api/categories/${editingCategory.id}` : "/api/categories";
    const method = isEdit ? "PUT" : "POST";

    try {
      const res = await fetch(endpoint, {
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(categoryForm)
      });

      if (res.ok) {
        triggerToast(`Category ${isEdit ? "updated" : "created"} successfully!`, "success");
        setShowCategoryForm(false);
        setEditingCategory(null);
        setCategoryForm({ name: "", description: "" });
        fetchCategories();
        loadAdminData();
      } else {
        const errData = await res.json();
        triggerToast(errData.message || "Category operation failed", "error");
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleEditCategoryClick = (cat: Category) => {
    setEditingCategory(cat);
    setCategoryForm({ name: cat.name, description: cat.description });
    setShowCategoryForm(true);
  };

  const handleDeleteCategory = async (id: string) => {
    if (!token) return;
    if (!window.confirm("Deleting this category will not delete its associated products. Proceed?")) return;

    try {
      const res = await fetch(`/api/categories/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        triggerToast("Category deleted.", "info");
        fetchCategories();
        loadAdminData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Orders updates
  const handleMarkDelivered = async (orderId: string) => {
    if (!token) return;
    try {
      const res = await fetch(`/api/orders/${orderId}/deliver`, {
        method: "PUT",
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        triggerToast("Order marked as Delivered!", "success");
        loadAdminData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // User management updates
  const handleToggleRole = async (userId: string, currentRole: string) => {
    if (!token) return;
    const nextRole = currentRole === "admin" ? "user" : "admin";
    if (userId === currentUser?.id) {
      triggerToast("You cannot change your own administrative role.", "error");
      return;
    }

    try {
      const res = await fetch(`/api/admin/users/${userId}/role`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ role: nextRole })
      });
      if (res.ok) {
        triggerToast("User privilege toggled successfully.", "success");
        loadAdminData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteUser = async (userId: string) => {
    if (!token) return;
    if (userId === currentUser?.id) {
      triggerToast("Self-deletion is forbidden.", "error");
      return;
    }
    if (!window.confirm("Permanently ban and delete user from database?")) return;

    try {
      const res = await fetch(`/api/admin/users/${userId}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        triggerToast("User removed from database.", "info");
        loadAdminData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Guard: Admin only!
  if (!currentUser || currentUser.role !== "admin") {
    return (
      <div className="max-w-md mx-auto px-4 py-24 text-center space-y-6 bg-transparent min-h-screen">
        <ShieldAlert className="h-16 w-16 text-rose-500 mx-auto" />
        <h2 className="text-2xl font-black text-gray-950">Privilege Level Violation</h2>
        <p className="text-gray-500 text-sm leading-relaxed">
          The requested system view requires SHOPEZ Administrator permissions. Log in with admin credentials to continue.
        </p>
        <button onClick={() => navigate("profile")} className="bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-full py-2.5 px-6 text-sm cursor-pointer">
          Return to Sign In Page
        </button>
      </div>
    );
  }

  return (
    <div className="font-sans text-gray-900 bg-transparent min-h-screen py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        
        {/* Workspace Title bar */}
        <div className="border-b border-white/15 pb-5 flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight text-gray-900">SHOPEZ Admin Workspace</h1>
            <p className="text-sm text-gray-500 mt-1">Directly control active product catalog items, categories, customer orders, and site-wide users.</p>
          </div>
          <button onClick={loadAdminData} className="text-xs bg-white/20 border border-white/30 rounded-full py-2 px-4 hover:bg-white/30 font-bold cursor-pointer transition-all">Refresh Workspace</button>
        </div>

        {/* Dashboard Tabs header */}
        <div className="flex flex-wrap border-b border-white/10 gap-1 sm:gap-2">
          {(["dashboard", "products", "categories", "orders", "users"] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => { setActiveTab(tab); setShowProductForm(false); setShowCategoryForm(false); }}
              className={`py-3 px-5 text-xs sm:text-sm font-bold border-b-2 capitalize transition-all focus:outline-none cursor-pointer ${
                activeTab === tab 
                  ? "border-blue-600 text-blue-600" 
                  : "border-transparent text-gray-400 hover:text-gray-700 hover:border-gray-200"
              }`}
            >
              {tab} tab
            </button>
          ))}
        </div>

        {loading ? (
          <div className="flex flex-col justify-center items-center py-24 space-y-3">
            <Loader2 className="h-10 w-10 text-blue-600 animate-spin" />
            <p className="text-sm text-gray-500 font-semibold">Synchronizing admin tables...</p>
          </div>
        ) : (
          <div className="space-y-8">

            {/* TAB 1: TELEMETRY DASHBOARD */}
            {activeTab === "dashboard" && stats && (
              <div className="space-y-8 animate-fade-in">
                {/* Visual Widgets Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                  <div className="glass-card p-6 rounded-3xl shadow-md flex items-center justify-between">
                    <div>
                      <span className="text-xs text-gray-400 font-bold uppercase tracking-widest block">Total Sales Revenue</span>
                      <p className="text-2xl font-black text-gray-950 mt-1">${stats.stats.totalSales.toFixed(2)}</p>
                    </div>
                    <div className="bg-blue-50 text-blue-600 p-3 rounded-2xl">
                      <DollarSign className="h-6 w-6" />
                    </div>
                  </div>

                  <div className="glass-card p-6 rounded-3xl shadow-md flex items-center justify-between">
                    <div>
                      <span className="text-xs text-gray-400 font-bold uppercase tracking-widest block">Registered Customers</span>
                      <p className="text-2xl font-black text-gray-950 mt-1">{stats.stats.totalUsers}</p>
                    </div>
                    <div className="bg-indigo-50 text-indigo-600 p-3 rounded-2xl">
                      <Users className="h-6 w-6" />
                    </div>
                  </div>

                  <div className="glass-card p-6 rounded-3xl shadow-md flex items-center justify-between">
                    <div>
                      <span className="text-xs text-gray-400 font-bold uppercase tracking-widest block">Logged Transactions</span>
                      <p className="text-2xl font-black text-gray-950 mt-1">{stats.stats.totalOrders}</p>
                    </div>
                    <div className="bg-amber-50 text-amber-600 p-3 rounded-2xl">
                      <ShoppingBag className="h-6 w-6" />
                    </div>
                  </div>

                  <div className="glass-card p-6 rounded-3xl shadow-md flex items-center justify-between">
                    <div>
                      <span className="text-xs text-gray-400 font-bold uppercase tracking-widest block">Active Catalog Items</span>
                      <p className="text-2xl font-black text-gray-950 mt-1">{stats.stats.totalProducts}</p>
                    </div>
                    <div className="bg-emerald-50 text-emerald-600 p-3 rounded-2xl">
                      <Layers className="h-6 w-6" />
                    </div>
                  </div>
                </div>

                {/* Highly Polished SVG Graphics Section */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  {/* Chart A: Sales history Area Chart */}
                  <div className="glass-panel p-6 rounded-3xl shadow-md space-y-4">
                    <div className="flex items-center justify-between">
                      <h4 className="font-extrabold text-base text-gray-900 flex items-center"><TrendingUp className="h-4 w-4 mr-2 text-blue-500" /> Sales Trend Tracking</h4>
                      <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Dynamic Timeline (USD)</span>
                    </div>

                    {/* Responsive Line/Area graph built purely using standard SVG paths */}
                    <div className="h-64 w-full relative pt-4">
                      {/* Grid background lines */}
                      <div className="absolute inset-0 flex flex-col justify-between py-6 border-b border-white/10 pointer-events-none">
                        <div className="border-t border-white/5 h-0"></div>
                        <div className="border-t border-white/5 h-0"></div>
                        <div className="border-t border-white/5 h-0"></div>
                      </div>

                      <svg viewBox="0 0 500 200" className="w-full h-full">
                        <defs>
                          <linearGradient id="salesGrad" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#2563eb" stopOpacity="0.25" />
                            <stop offset="100%" stopColor="#2563eb" stopOpacity="0.00" />
                          </linearGradient>
                        </defs>
                        {/* Area Spline */}
                        <path 
                          d="M 50,150 Q 120,110 190,130 T 330,80 T 450,40 L 450,180 L 50,180 Z" 
                          fill="url(#salesGrad)"
                        />
                        {/* Line Spline */}
                        <path 
                          d="M 50,150 Q 120,110 190,130 T 330,80 T 450,40" 
                          fill="none" 
                          stroke="#2563eb" 
                          strokeWidth="3.5"
                          strokeLinecap="round"
                        />
                        {/* Points */}
                        <circle cx="50" cy="150" r="5" fill="#2563eb" stroke="#fff" strokeWidth="2" />
                        <circle cx="190" cy="130" r="5" fill="#2563eb" stroke="#fff" strokeWidth="2" />
                        <circle cx="330" cy="80" r="5" fill="#2563eb" stroke="#fff" strokeWidth="2" />
                        <circle cx="450" cy="40" r="5" fill="#2563eb" stroke="#fff" strokeWidth="2" />

                        {/* Chart labels */}
                        <text x="50" y="195" fill="#9ca3af" fontSize="9" textAnchor="middle">Week 1</text>
                        <text x="190" y="195" fill="#9ca3af" fontSize="9" textAnchor="middle">Week 2</text>
                        <text x="330" y="195" fill="#9ca3af" fontSize="9" textAnchor="middle">Week 3</text>
                        <text x="450" y="195" fill="#9ca3af" fontSize="9" textAnchor="middle">Week 4 (Current)</text>
                      </svg>
                    </div>
                  </div>

                  {/* Chart B: Category shares Stacked bar chart */}
                  <div className="glass-panel p-6 rounded-3xl shadow-md space-y-4">
                    <div className="flex items-center justify-between">
                      <h4 className="font-extrabold text-base text-gray-900 flex items-center"><BarChart4 className="h-4 w-4 mr-2 text-indigo-500" /> Category Share breakdown</h4>
                      <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Inventory Sales Share</span>
                    </div>

                    <div className="space-y-4.5 pt-4">
                      {stats.salesByCategory.map((cat, idx) => {
                        const totalVals = stats.salesByCategory.reduce((acc, c) => acc + c.value, 0) || 1;
                        const percentage = Number(((cat.value / totalVals) * 100).toFixed(1));
                        
                        const colorClass = [
                          "bg-blue-500", "bg-indigo-500", "bg-rose-500", "bg-emerald-500"
                        ][idx % 4];

                        return (
                          <div key={cat.name} className="space-y-1.5">
                            <div className="flex items-center justify-between text-xs font-semibold">
                              <span className="text-gray-700">{cat.name}</span>
                              <span className="text-gray-950 font-extrabold">${cat.value.toFixed(2)} ({percentage}%)</span>
                            </div>
                            <div className="w-full bg-white/10 h-2.5 rounded-full overflow-hidden">
                              <div className={`${colorClass} h-full rounded-full`} style={{ width: `${Math.max(4, percentage)}%` }}></div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Top Sellers list */}
                <div className="glass-panel p-6 rounded-3xl shadow-md space-y-4">
                  <h4 className="font-extrabold text-base text-gray-950">Top-Selling Products</h4>
                  
                  {stats.topSelling.length === 0 ? (
                    <div className="text-center py-6 text-xs text-gray-400">No product sales logged yet. Complete standard mock checkouts to see graphs.</div>
                  ) : (
                    <div className="divide-y divide-white/10">
                      {stats.topSelling.map((p, i) => (
                        <div key={i} className="py-3 flex items-center justify-between text-xs first:pt-0 last:pb-0">
                          <span className="font-bold text-gray-800">{p.name}</span>
                          <span className="text-gray-500">Qty Sold: <strong className="text-blue-600 font-black">{p.qty}</strong> units | Rev: <strong>${p.revenue.toFixed(2)}</strong></span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* TAB 2: PRODUCT CRUD */}
            {activeTab === "products" && (
              <div className="space-y-6 animate-fade-in">
                <div className="flex justify-between items-center glass-card p-4 rounded-3xl shadow-md">
                  <h3 className="font-extrabold text-lg text-gray-950">Active Catalog Management ({productList.length} products)</h3>
                  
                  {!showProductForm && (
                    <button
                      onClick={() => {
                        setEditingProduct(null);
                        setProductForm({
                          name: "", price: 0, originalPrice: 0, description: "", brand: "", category: categories[0]?.name || "Smartphones",
                          image: "", countInStock: 10, spec_material: "", spec_weight: "", spec_dimensions: "", spec_warranty: "", spec_features: ""
                        });
                        setShowProductForm(true);
                      }}
                      className="inline-flex items-center bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-full py-2 px-5 transition-all cursor-pointer"
                    >
                      <PlusCircle className="h-4 w-4 mr-1.5" />
                      Add New Product
                    </button>
                  )}
                </div>

                {/* Form Overlay toggle */}
                {showProductForm && (
                  <form onSubmit={handleProductSubmit} className="glass-panel rounded-3xl p-6 shadow-md grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div className="md:col-span-2 border-b border-white/10 pb-2 flex justify-between items-center">
                      <h4 className="font-bold text-base text-gray-950 flex items-center"><Wrench className="h-4 w-4 mr-2 text-blue-500" /> {editingProduct ? `Edit Specifications: ${editingProduct.name}` : "Create New Product Sheet"}</h4>
                      <button type="button" onClick={() => { setShowProductForm(false); setEditingProduct(null); }} className="text-xs text-rose-500 font-extrabold">Close Form</button>
                    </div>

                    {/* Standard Inputs */}
                    <div>
                      <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Product Title</label>
                      <input 
                        type="text" required value={productForm.name} 
                        onChange={(e) => setProductForm({...productForm, name: e.target.value})}
                        placeholder="e.g. iPhone 15 Pro Max"
                        className="w-full glass-input rounded-xl py-2 px-3 text-xs"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Category Slug</label>
                      <select 
                        value={productForm.category} 
                        onChange={(e) => setProductForm({...productForm, category: e.target.value})}
                        className="w-full glass-input rounded-xl py-2 px-3 text-xs font-semibold"
                      >
                        {categories.map((c) => (
                          <option key={c.id} value={c.name}>{c.name}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Selling Deal Price ($)</label>
                      <input 
                        type="number" required value={productForm.price} 
                        onChange={(e) => setProductForm({...productForm, price: Number(e.target.value)})}
                        className="w-full glass-input rounded-xl py-2 px-3 text-xs"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Original MSRP Price ($)</label>
                      <input 
                        type="number" value={productForm.originalPrice} 
                        onChange={(e) => setProductForm({...productForm, originalPrice: Number(e.target.value)})}
                        className="w-full glass-input rounded-xl py-2 px-3 text-xs"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Brand Manufacturer</label>
                      <input 
                        type="text" required value={productForm.brand} 
                        onChange={(e) => setProductForm({...productForm, brand: e.target.value})}
                        placeholder="e.g. Apple"
                        className="w-full glass-input rounded-xl py-2 px-3 text-xs"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Units In Stock</label>
                      <input 
                        type="number" required value={productForm.countInStock} 
                        onChange={(e) => setProductForm({...productForm, countInStock: Number(e.target.value)})}
                        className="w-full glass-input rounded-xl py-2 px-3 text-xs"
                      />
                    </div>

                    <div className="md:col-span-2">
                      <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Product Illustration Image URL</label>
                      <input 
                        type="text" value={productForm.image} 
                        onChange={(e) => setProductForm({...productForm, image: e.target.value})}
                        placeholder="https://images.unsplash.com/photo-..."
                        className="w-full glass-input rounded-xl py-2 px-3 text-xs"
                      />
                    </div>

                    <div className="md:col-span-2">
                      <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Product Brief Description</label>
                      <textarea 
                        rows={3} value={productForm.description} 
                        onChange={(e) => setProductForm({...productForm, description: e.target.value})}
                        placeholder="Enter short paragraph summaries here..."
                        className="w-full glass-input rounded-xl p-3 text-xs"
                      ></textarea>
                    </div>

                    {/* Detailed Specifications sub-sections */}
                    <div className="md:col-span-2 border-t border-white/10 pt-2.5">
                      <span className="text-xs font-bold text-blue-600 uppercase block tracking-wider mb-3">Compare Spec Matrix Attributes</span>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-[11px] text-gray-400 font-bold mb-1">Build Materials / Finishes</label>
                          <input 
                            type="text" value={productForm.spec_material} 
                            onChange={(e) => setProductForm({...productForm, spec_material: e.target.value})}
                            placeholder="e.g. Titanium Frame, Ceramic Shield"
                            className="w-full glass-input rounded-xl py-2 px-3 text-xs"
                          />
                        </div>

                        <div>
                          <label className="block text-[11px] text-gray-400 font-bold mb-1">Weight</label>
                          <input 
                            type="text" value={productForm.spec_weight} 
                            onChange={(e) => setProductForm({...productForm, spec_weight: e.target.value})}
                            placeholder="e.g. 221g"
                            className="w-full glass-input rounded-xl py-2 px-3 text-xs"
                          />
                        </div>

                        <div>
                          <label className="block text-[11px] text-gray-400 font-bold mb-1">Dimensions</label>
                          <input 
                            type="text" value={productForm.spec_dimensions} 
                            onChange={(e) => setProductForm({...productForm, spec_dimensions: e.target.value})}
                            placeholder="e.g. 159.9 x 76.7 x 8.25 mm"
                            className="w-full glass-input rounded-xl py-2 px-3 text-xs"
                          />
                        </div>

                        <div>
                          <label className="block text-[11px] text-gray-400 font-bold mb-1">Warranty Term</label>
                          <input 
                            type="text" value={productForm.spec_warranty} 
                            onChange={(e) => setProductForm({...productForm, spec_warranty: e.target.value})}
                            placeholder="e.g. 1 Year Limited Warranty"
                            className="w-full glass-input rounded-xl py-2 px-3 text-xs"
                          />
                        </div>

                        <div className="sm:col-span-2">
                          <label className="block text-[11px] text-gray-400 font-bold mb-1">Highlight Features</label>
                          <input 
                            type="text" value={productForm.spec_features} 
                            onChange={(e) => setProductForm({...productForm, spec_features: e.target.value})}
                            placeholder="e.g. Action Button, Dynamic Island, ProMotion Display"
                            className="w-full glass-input rounded-xl py-2 px-3 text-xs"
                          />
                        </div>
                      </div>
                    </div>

                    <div className="md:col-span-2 border-t border-white/10 pt-3 flex space-x-3 justify-end">
                      <button type="button" onClick={() => { setShowProductForm(false); setEditingProduct(null); }} className="bg-white/10 hover:bg-white/25 text-gray-600 rounded-full px-5 py-2 text-xs font-bold cursor-pointer transition-all">Cancel</button>
                      <button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white rounded-full px-6 py-2 text-xs font-bold cursor-pointer transition-all">Save Product Sheet</button>
                    </div>
                  </form>
                )}

                {/* Products Table listings */}
                <div className="glass-panel rounded-3xl shadow-md overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="bg-white/10 text-xs font-bold text-gray-400 uppercase border-b border-white/10">
                          <th className="p-4">Image</th>
                          <th className="p-4">Title</th>
                          <th className="p-4">Brand</th>
                          <th className="p-4">Category</th>
                          <th className="p-4">Price</th>
                          <th className="p-4">Stock</th>
                          <th className="p-4 text-center">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/10 text-xs text-gray-700">
                        {productList.map((p) => (
                          <tr key={p.id} className="hover:bg-white/15 transition-colors">
                            <td className="p-4">
                              <img src={p.image} className="h-9 w-9 rounded-lg object-cover" />
                            </td>
                            <td className="p-4 font-bold text-gray-950 max-w-[180px] truncate">{p.name}</td>
                            <td className="p-4 font-semibold">{p.brand}</td>
                            <td className="p-4">
                              <span className="bg-white/20 text-gray-700 px-2.5 py-0.5 rounded-full">{p.category}</span>
                            </td>
                            <td className="p-4 font-extrabold text-blue-600">${p.price}</td>
                            <td className="p-4 font-bold">
                              <span className={p.countInStock > 0 ? "text-emerald-600" : "text-rose-500"}>
                                {p.countInStock} pcs
                              </span>
                            </td>
                            <td className="p-4">
                              <div className="flex justify-center space-x-2">
                                <button
                                  onClick={() => handleEditProductClick(p)}
                                  className="p-1.5 rounded-lg border border-white/20 hover:bg-blue-50 hover:text-blue-600 transition-colors cursor-pointer"
                                  title="Edit product"
                                >
                                  <Edit3 className="h-4 w-4" />
                                </button>
                                <button
                                  onClick={() => handleDeleteProduct(p.id)}
                                  className="p-1.5 rounded-lg border border-white/20 hover:bg-rose-50 hover:text-rose-600 transition-colors cursor-pointer"
                                  title="Delete product"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 3: CATEGORY CRUD */}
            {activeTab === "categories" && (
              <div className="space-y-6 animate-fade-in">
                <div className="flex justify-between items-center glass-card p-4 rounded-3xl shadow-md">
                  <h3 className="font-extrabold text-lg text-gray-950">Active Categories ({categories.length})</h3>
                  {!showCategoryForm && (
                    <button
                      onClick={() => { setEditingCategory(null); setCategoryForm({ name: "", description: "" }); setShowCategoryForm(true); }}
                      className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-full py-2 px-5 cursor-pointer transition-all"
                    >
                      Add Category
                    </button>
                  )}
                </div>

                {showCategoryForm && (
                  <form onSubmit={handleCategorySubmit} className="glass-panel rounded-3xl p-6 shadow-md max-w-md space-y-4">
                    <h4 className="font-bold text-sm text-gray-950">{editingCategory ? "Edit Category Details" : "Create New Category"}</h4>
                    
                    <div>
                      <label className="block text-xs font-bold text-gray-400 mb-1">Category Title</label>
                      <input 
                        type="text" required value={categoryForm.name}
                        onChange={(e) => setCategoryForm({...categoryForm, name: e.target.value})}
                        className="w-full glass-input rounded-xl py-2 px-3 text-xs"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-gray-400 mb-1">Brief Description</label>
                      <textarea
                        rows={3} value={categoryForm.description}
                        onChange={(e) => setCategoryForm({...categoryForm, description: e.target.value})}
                        className="w-full glass-input rounded-xl py-2 px-3 text-xs"
                      ></textarea>
                    </div>

                    <div className="flex justify-end space-x-2 pt-2">
                      <button type="button" onClick={() => setShowCategoryForm(false)} className="bg-white/10 hover:bg-white/20 rounded-full py-1.5 px-4 text-xs font-bold cursor-pointer transition-all">Cancel</button>
                      <button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white rounded-full py-1.5 px-4 text-xs font-bold cursor-pointer transition-all">Save Category</button>
                    </div>
                  </form>
                )}

                <div className="glass-panel rounded-3xl shadow-md overflow-hidden">
                  <table className="w-full border-collapse text-left text-xs">
                    <thead>
                      <tr className="bg-white/10 font-bold border-b border-white/10 text-gray-400 uppercase">
                        <th className="p-4">ID</th>
                        <th className="p-4">Title</th>
                        <th className="p-4">SEO Slug</th>
                        <th className="p-4">Description</th>
                        <th className="p-4 text-center">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/10 text-gray-700">
                      {categories.map((cat) => (
                        <tr key={cat.id} className="hover:bg-white/15 transition-colors">
                          <td className="p-4 font-mono text-gray-400">{cat.id}</td>
                          <td className="p-4 font-bold text-gray-950">{cat.name}</td>
                          <td className="p-4 font-semibold text-blue-600">/{cat.slug}</td>
                          <td className="p-4 max-w-[200px] truncate">{cat.description}</td>
                          <td className="p-4 text-center">
                            <div className="flex justify-center space-x-2">
                              <button onClick={() => handleEditCategoryClick(cat)} className="p-1 border border-white/20 rounded hover:bg-blue-50 hover:text-blue-600 transition-all cursor-pointer"><Edit3 className="h-3.5 w-3.5" /></button>
                              <button onClick={() => handleDeleteCategory(cat.id)} className="p-1 border border-white/20 rounded hover:bg-rose-50 hover:text-rose-600 transition-all cursor-pointer"><Trash2 className="h-3.5 w-3.5" /></button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* TAB 4: SITE ORDERS LIST */}
            {activeTab === "orders" && (
              <div className="space-y-6 animate-fade-in">
                <div className="glass-card p-4 rounded-3xl shadow-md">
                  <h3 className="font-extrabold text-lg text-gray-950">Site-Wide Order Management ({orderList.length} orders)</h3>
                </div>

                <div className="glass-panel rounded-3xl shadow-md overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="bg-white/10 text-gray-400 font-bold uppercase border-b border-white/10">
                          <th className="p-4">Order ID</th>
                          <th className="p-4">User ID</th>
                          <th className="p-4">Total Amount</th>
                          <th className="p-4">Date</th>
                          <th className="p-4">Payment Status</th>
                          <th className="p-4">Delivery Status</th>
                          <th className="p-4 text-center">Quick Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/10 text-gray-700">
                        {orderList.map((ord) => (
                          <tr key={ord.id} className="hover:bg-white/15 transition-colors">
                            <td className="p-4 font-bold text-gray-950">{ord.id}</td>
                            <td className="p-4 font-mono text-gray-400">{ord.userId}</td>
                            <td className="p-4 font-extrabold text-blue-600">${ord.totalPrice.toFixed(2)}</td>
                            <td className="p-4 font-medium">{ord.createdAt.substring(0, 10)}</td>
                            <td className="p-4">
                              <span className={`px-2 py-0.5 rounded-full font-bold ${ord.isPaid ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-700"}`}>
                                {ord.isPaid ? "Paid" : "Unpaid"}
                              </span>
                            </td>
                            <td className="p-4">
                              <span className={`px-2 py-0.5 rounded-full font-bold ${ord.isDelivered ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"}`}>
                                {ord.isDelivered ? "Delivered" : "Processing"}
                              </span>
                            </td>
                            <td className="p-4 text-center">
                              {ord.isPaid && !ord.isDelivered ? (
                                <button
                                  onClick={() => handleMarkDelivered(ord.id)}
                                  className="bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-full py-1 px-3 text-[10px] transition-all cursor-pointer flex items-center justify-center space-x-1 mx-auto"
                                >
                                  <Truck className="h-3 w-3" />
                                  <span>Ship Order</span>
                                </button>
                              ) : (
                                <span className="text-gray-400 font-bold uppercase text-[9px] block">No Action Required</span>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 5: USER SECURITY PANEL */}
            {activeTab === "users" && (
              <div className="space-y-6 animate-fade-in">
                <div className="glass-card p-4 rounded-3xl shadow-md">
                  <h3 className="font-extrabold text-lg text-gray-950">Site User Privilege Management ({userList.length} users)</h3>
                </div>

                <div className="glass-panel rounded-3xl shadow-md overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="bg-white/10 text-gray-400 font-bold uppercase border-b border-white/10">
                          <th className="p-4">ID</th>
                          <th className="p-4">Name</th>
                          <th className="p-4">Email</th>
                          <th className="p-4">Active Role</th>
                          <th className="p-4 text-center">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/10 text-gray-700">
                        {userList.map((u) => (
                          <tr key={u.id} className="hover:bg-white/15 transition-colors">
                            <td className="p-4 font-mono text-gray-400">{u.id}</td>
                            <td className="p-4 font-bold text-gray-950">{u.name}</td>
                            <td className="p-4 font-semibold">{u.email}</td>
                            <td className="p-4">
                              <span className={`px-2.5 py-0.5 rounded-full font-bold uppercase text-[10px] ${u.role === "admin" ? "bg-blue-100 text-blue-700" : "bg-gray-100 text-gray-500"}`}>
                                {u.role}
                              </span>
                            </td>
                            <td className="p-4">
                              <div className="flex justify-center space-x-2">
                                <button
                                  onClick={() => handleToggleRole(u.id, u.role)}
                                  className="inline-flex items-center space-x-1.5 border border-white/20 hover:border-blue-500 rounded-xl py-2 px-4 hover:text-blue-600 hover:bg-blue-50/50 text-xs font-bold transition-all shrink-0 cursor-pointer"
                                >
                                  Toggle Admin
                                </button>
                                <button
                                  onClick={() => handleDeleteUser(u.id)}
                                  className="p-1.5 rounded-lg border border-white/20 hover:bg-rose-50 hover:text-rose-600 transition-colors cursor-pointer"
                                  title="Delete User"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

          </div>
        )}
      </div>
    </div>
  );
};
