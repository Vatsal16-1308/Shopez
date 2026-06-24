import React, { createContext, useContext, useState, useEffect } from "react";
import { User, Product, CartItem, Order, Category } from "../types.ts";

export type ViewType = 
  | "home" 
  | "products" 
  | "product-details" 
  | "compare" 
  | "cart" 
  | "wishlist" 
  | "checkout" 
  | "profile" 
  | "orders" 
  | "admin";

interface AppContextProps {
  currentUser: User | null;
  token: string | null;
  cart: CartItem[];
  wishlist: Product[];
  compareList: Product[];
  currentView: ViewType;
  selectedProductId: string | null;
  categories: Category[];
  activeAdminTab: string;
  
  // Auth actions
  login: (email: string, password: string) => Promise<User>;
  register: (name: string, email: string, password: string) => Promise<User>;
  logout: () => void;
  updateProfile: (data: { name?: string; email?: string; password?: string; profilePic?: string }) => Promise<User>;
  
  // Cart actions
  addToCart: (product: Product, qty?: number) => void;
  removeFromCart: (productId: string) => void;
  updateCartQty: (productId: string, qty: number) => void;
  clearCart: () => void;
  
  // Wishlist actions
  toggleWishlist: (product: Product) => Promise<void>;
  isInWishlist: (productId: string) => boolean;
  
  // Compare actions
  addToCompare: (product: Product) => void;
  removeFromCompare: (productId: string) => void;
  clearCompare: () => void;
  isInCompare: (productId: string) => boolean;
  
  // Navigation
  navigate: (view: ViewType, productId?: string | null) => void;
  setAdminTab: (tab: string) => void;
  
  // Shared fetch utilities
  fetchCategories: () => Promise<void>;
  triggerToast: (message: string, type?: "success" | "error" | "info") => void;
  toast: { message: string; type: "success" | "error" | "info" } | null;
}

const AppContext = createContext<AppContextProps | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [wishlist, setWishlist] = useState<Product[]>([]);
  const [compareList, setCompareList] = useState<Product[]>([]);
  const [currentView, setCurrentView] = useState<ViewType>("home");
  const [selectedProductId, setSelectedProductId] = useState<string | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [activeAdminTab, setActiveAdminTab] = useState<string>("dashboard");
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" | "info" } | null>(null);

  // Initialize Auth & Cart from LocalStorage
  useEffect(() => {
    const savedUser = localStorage.getItem("shopez_user");
    const savedToken = localStorage.getItem("shopez_token");
    const savedCart = localStorage.getItem("shopez_cart");
    const savedCompare = localStorage.getItem("shopez_compare");

    if (savedUser && savedToken) {
      try {
        const parsedUser = JSON.parse(savedUser);
        setCurrentUser(parsedUser);
        setToken(savedToken);
      } catch (e) {
        localStorage.removeItem("shopez_user");
        localStorage.removeItem("shopez_token");
      }
    }

    if (savedCart) {
      try {
        setCart(JSON.parse(savedCart));
      } catch (e) {
        localStorage.removeItem("shopez_cart");
      }
    }

    if (savedCompare) {
      try {
        setCompareList(JSON.parse(savedCompare));
      } catch (e) {
        localStorage.removeItem("shopez_compare");
      }
    }

    fetchCategories();
  }, []);

  // Sync Cart to LocalStorage and Backend (if logged in)
  useEffect(() => {
    localStorage.setItem("shopez_cart", JSON.stringify(cart));
    if (currentUser && token) {
      const apiCart = cart.map((item) => ({ productId: item.product.id, qty: item.qty }));
      fetch("/api/cart/sync", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ items: apiCart }),
      }).catch((err) => console.error("Failed to sync cart to backend:", err));
    }
  }, [cart, currentUser, token]);

  // Sync Compare List to LocalStorage
  useEffect(() => {
    localStorage.setItem("shopez_compare", JSON.stringify(compareList));
  }, [compareList]);

  // Sync Wishlist when user logs in/out
  useEffect(() => {
    if (currentUser && token) {
      fetch("/api/wishlist", {
        headers: { Authorization: `Bearer ${token}` },
      })
        .then((res) => {
          if (res.ok) return res.json();
          throw new Error("Failed to fetch wishlist");
        })
        .then((data) => setWishlist(data))
        .catch((err) => console.error(err));
    } else {
      setWishlist([]);
    }
  }, [currentUser, token]);

  const triggerToast = (message: string, type: "success" | "error" | "info" = "success") => {
    setToast({ message, type });
    setTimeout(() => {
      setToast(null);
    }, 3500);
  };

  const fetchCategories = async () => {
    try {
      const res = await fetch("/api/categories");
      if (res.ok) {
        const data = await res.json();
        setCategories(data);
      }
    } catch (err) {
      console.error("Error fetching categories:", err);
    }
  };

  const login = async (email: string, password: string): Promise<User> => {
    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });

    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.message || "Invalid login credentials");
    }

    setCurrentUser(data);
    setToken(data.token);
    localStorage.setItem("shopez_user", JSON.stringify(data));
    localStorage.setItem("shopez_token", data.token);
    triggerToast(`Welcome back, ${data.name}!`, "success");
    
    // Sync cart upon login
    if (cart.length > 0) {
      const apiCart = cart.map((item) => ({ productId: item.product.id, qty: item.qty }));
      fetch("/api/cart/sync", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${data.token}`,
        },
        body: JSON.stringify({ items: apiCart }),
      }).catch((err) => console.error("Failed to sync cart", err));
    }

    return data;
  };

  const register = async (name: string, email: string, password: string): Promise<User> => {
    const res = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, password }),
    });

    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.message || "Registration failed");
    }

    setCurrentUser(data);
    setToken(data.token);
    localStorage.setItem("shopez_user", JSON.stringify(data));
    localStorage.setItem("shopez_token", data.token);
    triggerToast(`Welcome to SHOPEZ, ${data.name}!`, "success");
    return data;
  };

  const logout = () => {
    setCurrentUser(null);
    setToken(null);
    setCart([]);
    setWishlist([]);
    localStorage.removeItem("shopez_user");
    localStorage.removeItem("shopez_token");
    localStorage.removeItem("shopez_cart");
    triggerToast("Logged out successfully", "info");
    setCurrentView("home");
  };

  const updateProfile = async (profileData: { name?: string; email?: string; password?: string; profilePic?: string }): Promise<User> => {
    if (!token) throw new Error("No authorization token");

    const res = await fetch("/api/auth/profile", {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(profileData),
    });

    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.message || "Failed to update profile");
    }

    setCurrentUser(data);
    setToken(data.token);
    localStorage.setItem("shopez_user", JSON.stringify(data));
    localStorage.setItem("shopez_token", data.token);
    triggerToast("Profile updated successfully!", "success");
    return data;
  };

  const addToCart = (product: Product, qty: number = 1) => {
    setCart((prevCart) => {
      const existing = prevCart.find((item) => item.product.id === product.id);
      if (existing) {
        const newQty = existing.qty + qty;
        if (newQty > product.countInStock) {
          triggerToast(`Cannot exceed available stock of ${product.countInStock} items.`, "error");
          return prevCart;
        }
        triggerToast(`Updated quantity of ${product.name} in your Cart!`, "success");
        return prevCart.map((item) =>
          item.product.id === product.id ? { ...item, qty: newQty } : item
        );
      }
      if (qty > product.countInStock) {
        triggerToast(`Insufficient stock of ${product.name}`, "error");
        return prevCart;
      }
      triggerToast(`Added ${product.name} to your Cart!`, "success");
      return [...prevCart, { product, qty }];
    });
  };

  const removeFromCart = (productId: string) => {
    setCart((prevCart) => prevCart.filter((item) => item.product.id !== productId));
    triggerToast("Item removed from Cart.", "info");
  };

  const updateCartQty = (productId: string, qty: number) => {
    setCart((prevCart) =>
      prevCart.map((item) => {
        if (item.product.id === productId) {
          if (qty > item.product.countInStock) {
            triggerToast(`Only ${item.product.countInStock} items left in stock.`, "error");
            return { ...item, qty: item.product.countInStock };
          }
          return { ...item, qty: Math.max(1, qty) };
        }
        return item;
      })
    );
  };

  const clearCart = () => {
    setCart([]);
  };

  const toggleWishlist = async (product: Product) => {
    if (!currentUser || !token) {
      triggerToast("Please login to save items to your wishlist.", "info");
      return;
    }

    const isWishlisted = wishlist.some((p) => p.id === product.id);
    const endpoint = isWishlisted ? "/api/wishlist/remove" : "/api/wishlist/add";

    try {
      const res = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ productId: product.id }),
      });

      if (res.ok) {
        if (isWishlisted) {
          setWishlist((prev) => prev.filter((p) => p.id !== product.id));
          triggerToast(`Removed ${product.name} from Wishlist.`, "info");
        } else {
          setWishlist((prev) => [...prev, product]);
          triggerToast(`Saved ${product.name} to Wishlist!`, "success");
        }
      } else {
        const errData = await res.json();
        triggerToast(errData.message || "Failed to update wishlist", "error");
      }
    } catch (err) {
      console.error("Wishlist operation error:", err);
      triggerToast("Wishlist update failed.", "error");
    }
  };

  const isInWishlist = (productId: string) => {
    return wishlist.some((p) => p.id === productId);
  };

  const addToCompare = (product: Product) => {
    setCompareList((prev) => {
      if (prev.some((p) => p.id === product.id)) {
        triggerToast(`${product.name} is already in comparison list.`, "info");
        return prev;
      }
      if (prev.length >= 3) {
        triggerToast("You can compare up to 3 products maximum. Remove an item first.", "error");
        return prev;
      }
      triggerToast(`Added ${product.name} for Comparison!`, "success");
      return [...prev, product];
    });
  };

  const removeFromCompare = (productId: string) => {
    setCompareList((prev) => prev.filter((p) => p.id !== productId));
    triggerToast("Removed item from Comparison.", "info");
  };

  const clearCompare = () => {
    setCompareList([]);
    triggerToast("Cleared Comparison List.", "info");
  };

  const isInCompare = (productId: string) => {
    return compareList.some((p) => p.id === productId);
  };

  const navigate = (view: ViewType, productId: string | null = null) => {
    setCurrentView(view);
    setSelectedProductId(productId);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const setAdminTab = (tab: string) => {
    setActiveAdminTab(tab);
  };

  return (
    <AppContext.Provider
      value={{
        currentUser,
        token,
        cart,
        wishlist,
        compareList,
        currentView,
        selectedProductId,
        categories,
        activeAdminTab,
        login,
        register,
        logout,
        updateProfile,
        addToCart,
        removeFromCart,
        updateCartQty,
        clearCart,
        toggleWishlist,
        isInWishlist,
        addToCompare,
        removeFromCompare,
        clearCompare,
        isInCompare,
        navigate,
        setAdminTab,
        fetchCategories,
        triggerToast,
        toast,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error("useApp must be used within an AppProvider");
  }
  return context;
};
