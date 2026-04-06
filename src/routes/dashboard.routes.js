const express = require("express");
const router = express.Router();
const { authMiddleware } = require("../middleware/auth.middleware");
const requireRole = require("../middleware/role.middleware");
const dashboardController = require("../controllers/dashboard.controller");

// all dashboard routes are for logged in users only
router.get(
  "/",
  authMiddleware,
  requireRole(["user", "analyst", "admin"]),
  dashboardController.getDashboard,
);

router.get(
  "/summary",
  authMiddleware,
  requireRole(["user", "analyst", "admin"]),
  dashboardController.getPersonalSummary,
);

router.get(
  "/transactions",
  authMiddleware,
  requireRole(["user", "analyst", "admin"]),
  dashboardController.getPersonalTransactions,
);

router.get(
  "/trends",
  authMiddleware,
  requireRole(["user", "analyst", "admin"]),
  dashboardController.getPersonalTrends,
);

router.get(
  "/categories",
  authMiddleware,
  requireRole(["user", "analyst", "admin"]),
  dashboardController.getPersonalCategoryBreakdown,
);

module.exports = router;
