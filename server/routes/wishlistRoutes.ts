import express, { Response } from "express";
import { db, Wishlist } from "../db/store.ts";
import { protect, AuthenticatedRequest } from "../middleware/auth.ts";

const router = express.Router();

// @desc    Get user wishlist
// @route   GET /api/wishlist
// @access  Private
router.get("/", protect, (req: AuthenticatedRequest, res: Response) => {
  const user = req.user;
  if (!user) {
    res.status(401).json({ message: "User not authenticated" });
    return;
  }

  const wishlists = db.getWishlists();
  let wishlist = wishlists.find((w) => w.userId === user.id);

  if (!wishlist) {
    wishlist = { userId: user.id, productIds: [] };
    wishlists.push(wishlist);
    db.saveWishlists(wishlists);
  }

  // Populate actual product objects
  const products = db.getProducts();
  const wishlistedProducts = products.filter((p) => wishlist!.productIds.includes(p.id));

  res.json(wishlistedProducts);
});

// @desc    Add product to wishlist
// @route   POST /api/wishlist/add
// @access  Private
router.post("/add", protect, (req: AuthenticatedRequest, res: Response) => {
  const user = req.user;
  if (!user) {
    res.status(401).json({ message: "User not authenticated" });
    return;
  }

  const { productId } = req.body;
  if (!productId) {
    res.status(400).json({ message: "Product ID is required" });
    return;
  }

  const wishlists = db.getWishlists();
  let wishlistIndex = wishlists.findIndex((w) => w.userId === user.id);

  if (wishlistIndex === -1) {
    const newWishlist: Wishlist = { userId: user.id, productIds: [productId] };
    wishlists.push(newWishlist);
    db.saveWishlists(wishlists);
    res.json({ message: "Added to wishlist", productIds: [productId] });
  } else {
    const wishlist = wishlists[wishlistIndex];
    if (!wishlist.productIds.includes(productId)) {
      wishlist.productIds.push(productId);
      wishlists[wishlistIndex] = wishlist;
      db.saveWishlists(wishlists);
    }
    res.json({ message: "Added to wishlist", productIds: wishlist.productIds });
  }
});

// @desc    Remove product from wishlist
// @route   POST /api/wishlist/remove
// @access  Private
router.post("/remove", protect, (req: AuthenticatedRequest, res: Response) => {
  const user = req.user;
  if (!user) {
    res.status(401).json({ message: "User not authenticated" });
    return;
  }

  const { productId } = req.body;
  if (!productId) {
    res.status(400).json({ message: "Product ID is required" });
    return;
  }

  const wishlists = db.getWishlists();
  const wishlistIndex = wishlists.findIndex((w) => w.userId === user.id);

  if (wishlistIndex !== -1) {
    const wishlist = wishlists[wishlistIndex];
    wishlist.productIds = wishlist.productIds.filter((id) => id !== productId);
    wishlists[wishlistIndex] = wishlist;
    db.saveWishlists(wishlists);
    res.json({ message: "Removed from wishlist", productIds: wishlist.productIds });
  } else {
    res.status(404).json({ message: "Wishlist not found" });
  }
});

export default router;
