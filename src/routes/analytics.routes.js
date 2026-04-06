const express = require("express");
const router = express.Router();
const { authMiddleware } = require("../middleware/auth.middleware");
const requireRole = require("../middleware/role.middleware");
const analyticsController = require("../controllers/analytics.controller");

// all analytics routes — analyst and admin only
router.get(
  "/revenue",
  authMiddleware,
  requireRole(["analyst", "admin"]),
  analyticsController.getCompanyRevenue,
);

router.get(
  "/trends",
  authMiddleware,
  requireRole(["analyst", "admin"]),
  analyticsController.getCompanyTrends,
);

router.get(
  "/categories",
  authMiddleware,
  requireRole(["analyst", "admin"]),
  analyticsController.getCompanyCategoryBreakdown,
);

router.get(
  "/top-spenders",
  authMiddleware,
  requireRole(["analyst", "admin"]),
  analyticsController.getTopSpenders,
);

router.get(
  "/users/:id/summary",
  authMiddleware,
  requireRole(["analyst", "admin"]),
  analyticsController.getUserSummary,
);

module.exports = router;
