const express = require("express");
const router = express.Router();
const { authMiddleware } = require("../middleware/auth.middleware");
const requireRole = require("../middleware/role.middleware");
const adminController = require("../controllers/admin.controller");

// all admin routes — admin only
router.get(
  "/users",
  authMiddleware,
  requireRole(["admin"]),
  adminController.getAllUsers,
);

router.put(
  "/users/:id/role",
  authMiddleware,
  requireRole(["admin"]),
  adminController.updateUserRole,
);

router.put(
  "/users/:id/status",
  authMiddleware,
  requireRole(["admin"]),
  adminController.updateUserStatus,
);

router.get(
  "/accounts",
  authMiddleware,
  requireRole(["admin"]),
  adminController.getAllAccounts,
);

router.put(
  "/accounts/:id/status",
  authMiddleware,
  requireRole(["admin"]),
  adminController.updateAccountStatus,
);

module.exports = router;
