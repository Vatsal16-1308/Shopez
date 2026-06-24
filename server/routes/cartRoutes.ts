import express, { Response } from "express";
import { db, Cart, CartItem } from "../db/store.ts";
import { protect, AuthenticatedRequest } from "../middleware/auth.ts";

const router = express.Router();

// @desc    Get user cart
// @route   GET /api/cart
// @access  Private
router.get("/", protect, (req: AuthenticatedRequest, res: Response) => {
  const user = req.user;
  if (!user) {
    res.status(401).json({ message: "User not authenticated" });
    return;
  }

  const carts = db.getCarts();
  let cart = carts.find((c) => c.userId === user.id);

  if (!cart) {
    cart = { userId: user.id, items: [] };
    carts.push(cart);
    db.saveCarts(carts);
  }

  res.json(cart.items);
});

// @desc    Sync client-side cart to database
// @route   POST /api/cart/sync
// @access  Private
router.post("/sync", protect, (req: AuthenticatedRequest, res: Response) => {
  const user = req.user;
  if (!user) {
    res.status(401).json({ message: "User not authenticated" });
    return;
  }

  const { items } = req.body; // Expects array of { productId, qty }
  if (!items || !Array.isArray(items)) {
    res.status(400).json({ message: "Invalid items format" });
    return;
  }

  const carts = db.getCarts();
  const cartIndex = carts.findIndex((c) => c.userId === user.id);

  const cleanItems: CartItem[] = items.map((i) => ({
    productId: String(i.productId),
    qty: Number(i.qty),
  }));

  if (cartIndex === -1) {
    carts.push({ userId: user.id, items: cleanItems });
  } else {
    carts[cartIndex].items = cleanItems;
  }

  db.saveCarts(carts);
  res.json({ message: "Cart synchronized successfully", items: cleanItems });
});

export default router;
