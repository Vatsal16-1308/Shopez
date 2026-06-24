import express, { Response } from "express";
import bcrypt from "bcryptjs";
import { db, User } from "../db/store.ts";
import { protect, generateToken, AuthenticatedRequest } from "../middleware/auth.ts";

const router = express.Router();

// @desc    Register a new user
// @route   POST /api/auth/register
// @access  Public
router.post("/register", (req, res) => {
  const { name, email, password } = req.body;

  if (!name || !email || !password) {
    res.status(400).json({ message: "Please enter all fields" });
    return;
  }

  const users = db.getUsers();
  const userExists = users.some((u) => u.email.toLowerCase() === email.toLowerCase());

  if (userExists) {
    res.status(400).json({ message: "User already exists" });
    return;
  }

  // Create default admin if registration email is admin@shopez.com (easy for students/testing)
  const isEmailAdmin = email.toLowerCase() === "admin@shopez.com";
  const role = isEmailAdmin ? "admin" : "user";

  const newUser: User = {
    id: `user-${Date.now()}`,
    name,
    email: email.toLowerCase(),
    passwordHash: bcrypt.hashSync(password, 10),
    role,
    createdAt: new Date().toISOString(),
  };

  users.push(newUser);
  db.saveUsers(users);

  res.status(201).json({
    id: newUser.id,
    name: newUser.name,
    email: newUser.email,
    role: newUser.role,
    profilePic: newUser.profilePic,
    token: generateToken(newUser.id),
  });
});

// @desc    Auth user & get token
// @route   POST /api/auth/login
// @access  Public
router.post("/login", (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    res.status(400).json({ message: "Please provide email and password" });
    return;
  }

  const users = db.getUsers();
  const user = users.find((u) => u.email.toLowerCase() === email.toLowerCase());

  if (user && bcrypt.compareSync(password, user.passwordHash)) {
    res.json({
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      profilePic: user.profilePic,
      token: generateToken(user.id),
    });
  } else {
    res.status(401).json({ message: "Invalid email or password" });
  }
});

// @desc    Get user profile
// @route   GET /api/auth/profile
// @access  Private
router.get("/profile", protect, (req: AuthenticatedRequest, res: Response) => {
  const user = req.user;
  if (user) {
    res.json({
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      profilePic: user.profilePic,
    });
  } else {
    res.status(404).json({ message: "User not found" });
  }
});

// @desc    Update user profile
// @route   PUT /api/auth/profile
// @access  Private
router.put("/profile", protect, (req: AuthenticatedRequest, res: Response) => {
  const user = req.user;
  if (!user) {
    res.status(404).json({ message: "User not found" });
    return;
  }

  const { name, email, password, profilePic } = req.body;
  const users = db.getUsers();
  const userIndex = users.findIndex((u) => u.id === user.id);

  if (userIndex === -1) {
    res.status(404).json({ message: "User not found" });
    return;
  }

  const targetUser = users[userIndex];

  // Check email conflict
  if (email && email.toLowerCase() !== targetUser.email) {
    const emailConflict = users.some((u) => u.email.toLowerCase() === email.toLowerCase() && u.id !== user.id);
    if (emailConflict) {
      res.status(400).json({ message: "Email is already taken" });
      return;
    }
    targetUser.email = email.toLowerCase();
  }

  if (name) targetUser.name = name;
  if (profilePic !== undefined) targetUser.profilePic = profilePic;
  if (password) {
    targetUser.passwordHash = bcrypt.hashSync(password, 10);
  }

  users[userIndex] = targetUser;
  db.saveUsers(users);

  res.json({
    id: targetUser.id,
    name: targetUser.name,
    email: targetUser.email,
    role: targetUser.role,
    profilePic: targetUser.profilePic,
    token: generateToken(targetUser.id),
  });
});

export default router;
