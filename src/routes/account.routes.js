const express = require("express");
const authMiddleware = require("../middleware/auth.middleware");
const accountController = require("../controllers/account.controller");

const router = express.Router();

/**
 * - POST /api/accounts/
 * - Create a new account
 * - Protected Route
 */
router.post(
  "/",
  authMiddleware.authMiddleware,
  accountController.createAccountController,
);

// get all accounts of a logged in user
// POST /api/accounts/
router.get(
  "/",
  authMiddleware.authMiddleware,
  accountController.getUserAccountsController,
);

// get balance
// get - /api/accounts/balance/:accountId
router.get(
  "/balance/:accountId",
  authMiddleware.authMiddleware,
  accountController.getAccountBalanceController,
);

module.exports = router;
