import express, { Response } from "express";
import { db, Product, Review } from "../db/store.ts";
import { protect, admin, AuthenticatedRequest } from "../middleware/auth.ts";

const router = express.Router();

// @desc    Get all products with search, filter, sort, pagination
// @route   GET /api/products
// @access  Public
router.get("/", (req, res) => {
  let products = db.getProducts();

  // Search filter
  const search = req.query.search ? String(req.query.search).trim().toLowerCase() : "";
  if (search) {
    products = products.filter(
      (p) =>
        p.name.toLowerCase().includes(search) ||
        p.description.toLowerCase().includes(search) ||
        p.brand.toLowerCase().includes(search)
    );
  }

  // Category filter
  const category = req.query.category ? String(req.query.category) : "";
  if (category && category !== "All") {
    products = products.filter((p) => p.category.toLowerCase() === category.toLowerCase());
  }

  // Brand filter
  const brand = req.query.brand ? String(req.query.brand) : "";
  if (brand && brand !== "All") {
    products = products.filter((p) => p.brand.toLowerCase() === brand.toLowerCase());
  }

  // Price range filters
  const minPrice = req.query.minPrice ? Number(req.query.minPrice) : 0;
  const maxPrice = req.query.maxPrice ? Number(req.query.maxPrice) : Infinity;
  products = products.filter((p) => p.price >= minPrice && p.price <= maxPrice);

  // Sorting
  const sort = req.query.sort ? String(req.query.sort) : "newest";
  if (sort === "price-asc") {
    products.sort((a, b) => a.price - b.price);
  } else if (sort === "price-desc") {
    products.sort((a, b) => b.price - a.price);
  } else if (sort === "rating") {
    products.sort((a, b) => b.rating - a.rating);
  } else {
    // newest (mock id sorting as order of creation)
    products.sort((a, b) => b.id.localeCompare(a.id));
  }

  // Pagination
  const page = Number(req.query.page) || 1;
  const limit = Number(req.query.limit) || 8;
  const total = products.length;
  const totalPages = Math.ceil(total / limit);

  const startIndex = (page - 1) * limit;
  const paginatedProducts = products.slice(startIndex, startIndex + limit);

  res.json({
    products: paginatedProducts,
    page,
    pages: totalPages,
    total,
  });
});

// @desc    Get all unique brands
// @route   GET /api/products/brands
// @access  Public
router.get("/brands", (req, res) => {
  const products = db.getProducts();
  const brands = Array.from(new Set(products.map((p) => p.brand)));
  res.json(brands);
});

// @desc    Get single product details
// @route   GET /api/products/:id
// @access  Public
router.get("/:id", (req, res) => {
  const products = db.getProducts();
  const product = products.find((p) => p.id === req.params.id);

  if (product) {
    // Fetch product reviews too
    const allReviews = db.getReviews();
    const productReviews = allReviews.filter((r) => r.productId === req.params.id);

    res.json({
      ...product,
      reviews: productReviews,
    });
  } else {
    res.status(404).json({ message: "Product not found" });
  }
});

// @desc    Create a product
// @route   POST /api/products
// @access  Private/Admin
router.post("/", protect, admin, (req: AuthenticatedRequest, res: Response) => {
  const {
    name,
    price,
    originalPrice,
    description,
    brand,
    category,
    image,
    countInStock,
    spec_material,
    spec_weight,
    spec_dimensions,
    spec_warranty,
    spec_features,
  } = req.body;

  if (!name || !price || !brand || !category) {
    res.status(400).json({ message: "Name, price, brand, and category are required" });
    return;
  }

  const products = db.getProducts();
  const newProduct: Product = {
    id: `prod-${Date.now()}`,
    name,
    price: Number(price),
    originalPrice: Number(originalPrice || price),
    rating: 0,
    numReviews: 0,
    description: description || "",
    brand,
    category,
    image: image || "https://images.unsplash.com/photo-1531403009284-440f080d1e12?w=500&q=80",
    countInStock: Number(countInStock || 0),
    spec_brand: brand,
    spec_category: category,
    spec_material: spec_material || "Standard Materials",
    spec_weight: spec_weight || "N/A",
    spec_dimensions: spec_dimensions || "N/A",
    spec_warranty: spec_warranty || "1 Year Warranty",
    spec_features: spec_features || "N/A",
    availability: Number(countInStock) > 0 ? "In Stock" : "Out of Stock",
  };

  products.push(newProduct);
  db.saveProducts(products);

  res.status(201).json(newProduct);
});

// @desc    Update a product
// @route   PUT /api/products/:id
// @access  Private/Admin
router.put("/:id", protect, admin, (req: AuthenticatedRequest, res: Response) => {
  const products = db.getProducts();
  const index = products.findIndex((p) => p.id === req.params.id);

  if (index !== -1) {
    const updated = {
      ...products[index],
      ...req.body,
      price: req.body.price !== undefined ? Number(req.body.price) : products[index].price,
      originalPrice: req.body.originalPrice !== undefined ? Number(req.body.originalPrice) : products[index].originalPrice,
      countInStock: req.body.countInStock !== undefined ? Number(req.body.countInStock) : products[index].countInStock,
      availability: (req.body.countInStock !== undefined ? Number(req.body.countInStock) : products[index].countInStock) > 0 ? "In Stock" : "Out of Stock",
    };

    products[index] = updated;
    db.saveProducts(products);
    res.json(updated);
  } else {
    res.status(404).json({ message: "Product not found" });
  }
});

// @desc    Delete a product
// @route   DELETE /api/products/:id
// @access  Private/Admin
router.delete("/:id", protect, admin, (req: AuthenticatedRequest, res: Response) => {
  const products = db.getProducts();
  const filtered = products.filter((p) => p.id !== req.params.id);

  if (products.length !== filtered.length) {
    db.saveProducts(filtered);
    res.json({ message: "Product removed" });
  } else {
    res.status(404).json({ message: "Product not found" });
  }
});

// @desc    Create new review
// @route   POST /api/products/:id/reviews
// @access  Private
router.post("/:id/reviews", protect, (req: AuthenticatedRequest, res: Response) => {
  const { rating, comment } = req.body;
  const user = req.user;

  if (!user) {
    res.status(401).json({ message: "User not authenticated" });
    return;
  }

  const products = db.getProducts();
  const productIndex = products.findIndex((p) => p.id === req.params.id);

  if (productIndex === -1) {
    res.status(404).json({ message: "Product not found" });
    return;
  }

  const reviews = db.getReviews();

  // Check if user already reviewed
  const alreadyReviewed = reviews.some(
    (r) => r.productId === req.params.id && r.userId === user.id
  );

  if (alreadyReviewed) {
    res.status(400).json({ message: "Product already reviewed" });
    return;
  }

  const newReview: Review = {
    id: `rev-${Date.now()}`,
    productId: req.params.id,
    userId: user.id,
    userName: user.name,
    rating: Number(rating),
    comment,
    createdAt: new Date().toISOString(),
  };

  reviews.push(newReview);
  db.saveReviews(reviews);

  // Recalculate product rating and numReviews
  const productReviews = reviews.filter((r) => r.productId === req.params.id);
  const totalRating = productReviews.reduce((acc, item) => item.rating + acc, 0);
  const avgRating = Number((totalRating / productReviews.length).toFixed(1));

  products[productIndex].numReviews = productReviews.length;
  products[productIndex].rating = avgRating;

  db.saveProducts(products);

  res.status(201).json({ message: "Review added successfully", review: newReview });
});

export default router;
