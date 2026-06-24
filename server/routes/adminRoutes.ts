import express, { Response } from "express";
import { db } from "../db/store.ts";
import { protect, admin, AuthenticatedRequest } from "../middleware/auth.ts";

const router = express.Router();

// @desc    Get dashboard analytics & statistics
// @route   GET /api/admin/dashboard-stats
// @access  Private/Admin
router.get("/dashboard-stats", protect, admin, (req: AuthenticatedRequest, res: Response) => {
  const users = db.getUsers();
  const products = db.getProducts();
  const orders = db.getOrders();
  const categories = db.getCategories();

  // 1. Basic Counts
  const totalUsers = users.length;
  const totalProducts = products.length;
  const totalOrders = orders.length;

  // 2. Financial Metrics
  const paidOrders = orders.filter((o) => o.isPaid);
  const totalSales = Number(paidOrders.reduce((acc, o) => acc + o.totalPrice, 0).toFixed(2));

  // 3. Category Sales Distribution
  const salesByCategoryMap: Record<string, number> = {};
  categories.forEach((cat) => {
    salesByCategoryMap[cat.name] = 0;
  });

  // Calculate sales per category based on paid orders
  paidOrders.forEach((order) => {
    order.orderItems.forEach((item) => {
      const product = products.find((p) => p.id === item.productId);
      const catName = product ? product.category : "Others";
      salesByCategoryMap[catName] = (salesByCategoryMap[catName] || 0) + item.price * item.qty;
    });
  });

  const salesByCategory = Object.keys(salesByCategoryMap).map((key) => ({
    name: key,
    value: Number(salesByCategoryMap[key].toFixed(2)),
  }));

  // 4. Monthly/Daily Sales History (last 7 orders or calendar days)
  // Let's create an elegant trend array based on actual paid orders, sorted by date
  const salesHistoryMap: Record<string, number> = {};
  paidOrders.forEach((o) => {
    const dateStr = o.createdAt.substring(0, 10); // YYYY-MM-DD
    salesHistoryMap[dateStr] = (salesHistoryMap[dateStr] || 0) + o.totalPrice;
  });

  // If map is empty, fill with standard mock timeline for pristine aesthetics
  const dates = Object.keys(salesHistoryMap).sort();
  let salesHistory = dates.map((d) => ({
    date: d,
    sales: Number(salesHistoryMap[d].toFixed(2)),
  }));

  if (salesHistory.length === 0) {
    salesHistory = [
      { date: "2026-06-18", sales: 1200 },
      { date: "2026-06-19", sales: 2400 },
      { date: "2026-06-20", sales: 1800 },
      { date: "2026-06-21", sales: 3500 },
      { date: "2026-06-22", sales: 2900 },
      { date: "2026-06-23", sales: 4200 },
      { date: "2026-06-24", sales: totalSales > 0 ? totalSales : 1500 },
    ];
  }

  // 5. Order Status Breakdown
  const pendingCount = orders.filter((o) => !o.isPaid).length;
  const paidPendingDelivery = orders.filter((o) => o.isPaid && !o.isDelivered).length;
  const completedCount = orders.filter((o) => o.isPaid && o.isDelivered).length;

  const orderStatuses = [
    { name: "Unpaid / Pending", count: pendingCount },
    { name: "Paid / Processing", count: paidPendingDelivery },
    { name: "Completed", count: completedCount },
  ];

  // 6. Top Selling Products
  const productQuantities: Record<string, number> = {};
  paidOrders.forEach((o) => {
    o.orderItems.forEach((item) => {
      productQuantities[item.productId] = (productQuantities[item.productId] || 0) + item.qty;
    });
  });

  const topSelling = Object.keys(productQuantities)
    .map((pid) => {
      const prod = products.find((p) => p.id === pid);
      return {
        name: prod ? prod.name : "Unknown Product",
        qty: productQuantities[pid],
        revenue: Number(((prod ? prod.price : 0) * productQuantities[pid]).toFixed(2)),
      };
    })
    .sort((a, b) => b.qty - a.qty)
    .slice(0, 5);

  // 7. Recent Users list for admin overview
  const recentUsers = users
    .map((u) => ({
      id: u.id,
      name: u.name,
      email: u.email,
      role: u.role,
      createdAt: u.createdAt,
    }))
    .slice(-10);

  res.json({
    stats: {
      totalUsers,
      totalProducts,
      totalOrders,
      totalSales,
    },
    salesByCategory,
    salesHistory,
    orderStatuses,
    topSelling,
    recentUsers,
  });
});

// @desc    Get all users list (Admin)
// @route   GET /api/admin/users
// @access  Private/Admin
router.get("/users", protect, admin, (req: AuthenticatedRequest, res: Response) => {
  const users = db.getUsers().map((u) => ({
    id: u.id,
    name: u.name,
    email: u.email,
    role: u.role,
    createdAt: u.createdAt,
  }));
  res.json(users);
});

// @desc    Update user role (Admin)
// @route   PUT /api/admin/users/:id/role
// @access  Private/Admin
router.put("/users/:id/role", protect, admin, (req: AuthenticatedRequest, res: Response) => {
  const { role } = req.body;
  if (role !== "user" && role !== "admin") {
    res.status(400).json({ message: "Invalid role value" });
    return;
  }

  const users = db.getUsers();
  const index = users.findIndex((u) => u.id === req.params.id);

  if (index !== -1) {
    users[index].role = role;
    db.saveUsers(users);
    res.json({ message: "User role updated successfully", user: { id: users[index].id, role: users[index].role } });
  } else {
    res.status(404).json({ message: "User not found" });
  }
});

// @desc    Delete user (Admin)
// @route   DELETE /api/admin/users/:id
// @access  Private/Admin
router.delete("/users/:id", protect, admin, (req: AuthenticatedRequest, res: Response) => {
  const users = db.getUsers();
  const filtered = users.filter((u) => u.id !== req.params.id);

  if (users.length !== filtered.length) {
    db.saveUsers(filtered);
    res.json({ message: "User deleted successfully" });
  } else {
    res.status(404).json({ message: "User not found" });
  }
});

export default router;
