import express, { Response } from "express";
import { db, Order, OrderItem } from "../db/store.ts";
import { protect, admin, AuthenticatedRequest } from "../middleware/auth.ts";

const router = express.Router();

// @desc    Create new order
// @route   POST /api/orders
// @access  Private
router.post("/", protect, (req: AuthenticatedRequest, res: Response) => {
  const user = req.user;
  if (!user) {
    res.status(401).json({ message: "User not authenticated" });
    return;
  }

  const {
    orderItems,
    shippingAddress,
    paymentMethod,
    itemsPrice,
    taxPrice,
    shippingPrice,
    totalPrice,
  } = req.body;

  if (!orderItems || orderItems.length === 0) {
    res.status(400).json({ message: "No order items" });
    return;
  }

  const products = db.getProducts();

  // Validate stock & decrement
  for (const item of orderItems) {
    const prod = products.find((p) => p.id === item.productId);
    if (!prod) {
      res.status(404).json({ message: `Product ${item.name} not found` });
      return;
    }
    if (prod.countInStock < item.qty) {
      res.status(400).json({ message: `Insufficient stock for ${prod.name}. Only ${prod.countInStock} units left.` });
      return;
    }
  }

  // Decrement stock
  for (const item of orderItems) {
    const prodIndex = products.findIndex((p) => p.id === item.productId);
    products[prodIndex].countInStock -= item.qty;
    if (products[prodIndex].countInStock === 0) {
      products[prodIndex].availability = "Out of Stock";
    }
  }
  db.saveProducts(products);

  const newOrder: Order = {
    id: `ord-${Date.now()}`,
    userId: user.id,
    orderItems,
    shippingAddress,
    paymentMethod,
    itemsPrice: Number(itemsPrice),
    taxPrice: Number(taxPrice),
    shippingPrice: Number(shippingPrice),
    totalPrice: Number(totalPrice),
    isPaid: false,
    isDelivered: false,
    createdAt: new Date().toISOString(),
  };

  const orders = db.getOrders();
  orders.push(newOrder);
  db.saveOrders(orders);

  // Clear user's cart on order completion
  const carts = db.getCarts();
  const userCartIndex = carts.findIndex((c) => c.userId === user.id);
  if (userCartIndex !== -1) {
    carts[userCartIndex].items = [];
    db.saveCarts(carts);
  }

  res.status(201).json(newOrder);
});

// @desc    Get logged in user orders
// @route   GET /api/orders/myorders
// @access  Private
router.get("/myorders", protect, (req: AuthenticatedRequest, res: Response) => {
  const user = req.user;
  if (!user) {
    res.status(401).json({ message: "User not authenticated" });
    return;
  }

  const orders = db.getOrders();
  const myOrders = orders.filter((o) => o.userId === user.id);
  res.json(myOrders.sort((a, b) => b.createdAt.localeCompare(a.createdAt)));
});

// @desc    Get order by ID
// @route   GET /api/orders/:id
// @access  Private
router.get("/:id", protect, (req: AuthenticatedRequest, res: Response) => {
  const user = req.user;
  if (!user) {
    res.status(401).json({ message: "User not authenticated" });
    return;
  }

  const orders = db.getOrders();
  const order = orders.find((o) => o.id === req.params.id);

  if (order) {
    // Only allow owner or admin
    if (order.userId === user.id || user.role === "admin") {
      res.json(order);
    } else {
      res.status(403).json({ message: "Not authorized to view this order" });
    }
  } else {
    res.status(404).json({ message: "Order not found" });
  }
});

// @desc    Update order to paid
// @route   PUT /api/orders/:id/pay
// @access  Private
router.put("/:id/pay", protect, (req: AuthenticatedRequest, res: Response) => {
  const orders = db.getOrders();
  const index = orders.findIndex((o) => o.id === req.params.id);

  if (index !== -1) {
    const order = orders[index];
    order.isPaid = true;
    order.paidAt = new Date().toISOString();
    orders[index] = order;
    db.saveOrders(orders);
    res.json(order);
  } else {
    res.status(404).json({ message: "Order not found" });
  }
});

// @desc    Get all orders
// @route   GET /api/orders
// @access  Private/Admin
router.get("/", protect, admin, (req: AuthenticatedRequest, res: Response) => {
  const orders = db.getOrders();
  res.json(orders.sort((a, b) => b.createdAt.localeCompare(a.createdAt)));
});

// @desc    Update order to delivered
// @route   PUT /api/orders/:id/deliver
// @access  Private/Admin
router.put("/:id/deliver", protect, admin, (req: AuthenticatedRequest, res: Response) => {
  const orders = db.getOrders();
  const index = orders.findIndex((o) => o.id === req.params.id);

  if (index !== -1) {
    const order = orders[index];
    order.isDelivered = true;
    order.deliveredAt = new Date().toISOString();
    orders[index] = order;
    db.saveOrders(orders);
    res.json(order);
  } else {
    res.status(404).json({ message: "Order not found" });
  }
});

export default router;
