const express = require("express");
const router = express.Router();
const userController = require("../controllers/userController");

// Auth
router.post("/users/login", userController.login);

// Create
router.post("/users", userController.createUser);

// Read
router.get("/users", userController.getAllUsers);

// ⚠️ yang spesifik dulu
router.get("/users/role/:role", userController.getUsersByRole);

// baru yang parameter umum
router.get("/users/:id", userController.getUserById);

// Update
router.put("/users/:id", userController.updateUser);
router.put("/users/:id/password", userController.updatePassword);

// Delete
router.delete("/users/:id", userController.deleteUser);

module.exports = router;
