import express from "express";
import path from "path";
import cors from "cors";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";

// Load environment variables
dotenv.config();

// Import routes
import authRoutes from "./server/routes/authRoutes.ts";
import productRoutes from "./server/routes/productRoutes.ts";
import categoryRoutes from "./server/routes/categoryRoutes.ts";
import orderRoutes from "./server/routes/orderRoutes.ts";
import wishlistRoutes from "./server/routes/wishlistRoutes.ts";
import cartRoutes from "./server/routes/cartRoutes.ts";
import adminRoutes from "./server/routes/adminRoutes.ts";

// Setup initial admin user in store if not present
import { db } from "./server/db/store.ts";
import bcrypt from "bcryptjs";

const PORT = 3000;

async function startServer() {
  const app = express();

  // Standard middleware
  app.use(cors());
  app.use(express.json());

  // Setup initial admin user if no users exist
  const users = db.getUsers();
  if (users.length === 0) {
    users.push({
      id: "admin-user",
      name: "ShopEz Administrator",
      email: "admin@shopez.com",
      passwordHash: bcrypt.hashSync("admin123", 10),
      role: "admin",
      createdAt: new Date().toISOString(),
    });
    // Create a default user too
    users.push({
      id: "default-user",
      name: "John Doe",
      email: "john@example.com",
      passwordHash: bcrypt.hashSync("password123", 10),
      role: "user",
      createdAt: new Date().toISOString(),
    });
    db.saveUsers(users);
  }

  // Mount API Routes
  app.use("/api/auth", authRoutes);
  app.use("/api/products", productRoutes);
  app.use("/api/categories", categoryRoutes);
  app.use("/api/orders", orderRoutes);
  app.use("/api/wishlist", wishlistRoutes);
  app.use("/api/cart", cartRoutes);
  app.use("/api/admin", adminRoutes);

  // Health check API
  app.get("/api/health", (req, res) => {
    res.json({ status: "healthy", app: "SHOPEZ", timestamp: new Date().toISOString() });
  });

  // Setup Vite Dev / Production Middlewares
  if (process.env.NODE_ENV !== "production") {
    console.log("Starting server in DEVELOPMENT mode with Vite dev middleware...");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    console.log("Starting server in PRODUCTION mode with static file assets...");
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`========================================`);
    console.log(`🛒 SHOPEZ Server is active at:`);
    console.log(`👉 http://localhost:${PORT}`);
    console.log(`👉 Environment: ${process.env.NODE_ENV || "development"}`);
    console.log(`========================================`);
  });
}

startServer().catch((err) => {
  console.error("Critical: Failed to boot SHOPEZ server:", err);
});
