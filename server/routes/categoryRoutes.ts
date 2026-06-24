import express, { Response } from "express";
import { db, Category } from "../db/store.ts";
import { protect, admin, AuthenticatedRequest } from "../middleware/auth.ts";

const router = express.Router();

// @desc    Get all categories
// @route   GET /api/categories
// @access  Public
router.get("/", (req, res) => {
  const categories = db.getCategories();
  res.json(categories);
});

// @desc    Create a category
// @route   POST /api/categories
// @access  Private/Admin
router.post("/", protect, admin, (req: AuthenticatedRequest, res: Response) => {
  const { name, description } = req.body;

  if (!name) {
    res.status(400).json({ message: "Name is required" });
    return;
  }

  const categories = db.getCategories();
  const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)+/g, "");

  if (categories.some((c) => c.slug === slug)) {
    res.status(400).json({ message: "Category with this name or slug already exists" });
    return;
  }

  const newCategory: Category = {
    id: `cat-${Date.now()}`,
    name,
    slug,
    description: description || "",
  };

  categories.push(newCategory);
  db.saveCategories(categories);

  res.status(201).json(newCategory);
});

// @desc    Update a category
// @route   PUT /api/categories/:id
// @access  Private/Admin
router.put("/:id", protect, admin, (req: AuthenticatedRequest, res: Response) => {
  const { name, description } = req.body;
  const categories = db.getCategories();
  const index = categories.findIndex((c) => c.id === req.params.id);

  if (index !== -1) {
    if (name) {
      categories[index].name = name;
      categories[index].slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)+/g, "");
    }
    if (description !== undefined) {
      categories[index].description = description;
    }

    db.saveCategories(categories);
    res.json(categories[index]);
  } else {
    res.status(404).json({ message: "Category not found" });
  }
});

// @desc    Delete a category
// @route   DELETE /api/categories/:id
// @access  Private/Admin
router.delete("/:id", protect, admin, (req: AuthenticatedRequest, res: Response) => {
  const categories = db.getCategories();
  const filtered = categories.filter((c) => c.id !== req.params.id);

  if (categories.length !== filtered.length) {
    db.saveCategories(filtered);
    res.json({ message: "Category deleted successfully" });
  } else {
    res.status(404).json({ message: "Category not found" });
  }
});

export default router;
