const accountModel = require("../models/account.model");
const transactionModel = require("../models/transaction.model");
const ledgerModel = require("../models/ledger.model");

// GET /api/dashboard
// returns all accounts + total balance for the logged in user
async function getDashboard(req, res) {
  try {
    const accounts = await accountModel.find({ user: req.user._id });

    // get balance for each account
    const accountsWithBalance = await Promise.all(
      accounts.map(async (account) => {
        const balance = await account.getBalance();
        return {
          _id: account._id,
          status: account.status,
          currency: account.currency,
          createdAt: account.createdAt,
          balance,
        };
      }),
    );

    const totalBalance = accountsWithBalance.reduce(
      (sum, acc) => sum + acc.balance,
      0,
    );

    // last 5 transactions across all user accounts
    const accountIds = accounts.map((a) => a._id);
    const recentTransactions = await transactionModel
      .find({
        $or: [
          { fromAccount: { $in: accountIds } },
          { toAccount: { $in: accountIds } },
        ],
        status: "COMPLETED",
      })
      .sort({ createdAt: -1 })
      .limit(5)
      .populate("fromAccount", "currency")
      .populate("toAccount", "currency");

    return res.status(200).json({
      accounts: accountsWithBalance,
      totalBalance,
      recentTransactions,
    });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
}

// GET /api/dashboard/summary
// total credited, total debited, net for the logged in user
async function getPersonalSummary(req, res) {
  try {
    const accounts = await accountModel.find({ user: req.user._id });
    const accountIds = accounts.map((a) => a._id);

    const [result] = await ledgerModel.aggregate([
      { $match: { account: { $in: accountIds } } },
      {
        $group: {
          _id: null,
          totalCredit: {
            $sum: { $cond: [{ $eq: ["$type", "CREDIT"] }, "$amount", 0] },
          },
          totalDebit: {
            $sum: { $cond: [{ $eq: ["$type", "DEBIT"] }, "$amount", 0] },
          },
        },
      },
    ]);

    return res.status(200).json({
      totalCredit: result?.totalCredit || 0,
      totalDebit: result?.totalDebit || 0,
      netBalance: (result?.totalCredit || 0) - (result?.totalDebit || 0),
    });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
}

// GET /api/dashboard/transactions
// all transactions for the logged in user with optional filters
// query params: ?category=Food&from=2026-01-01&to=2026-03-31
async function getPersonalTransactions(req, res) {
  try {
    const accounts = await accountModel.find({ user: req.user._id });
    const accountIds = accounts.map((a) => a._id);

    const { category, from, to } = req.query;

    let filter = {
      $or: [
        { fromAccount: { $in: accountIds } },
        { toAccount: { $in: accountIds } },
      ],
      status: "COMPLETED",
    };

    if (category) filter.category = category;

    if (from || to) {
      filter.createdAt = {};
      if (from) {
        const fromDate = new Date(from);
        if (isNaN(fromDate))
          return res.status(400).json({ message: "Invalid from date" });
        filter.createdAt.$gte = fromDate;
      }
      if (to) {
        const toDate = new Date(to);
        if (isNaN(toDate))
          return res.status(400).json({ message: "Invalid to date" });
        filter.createdAt.$lte = toDate;
      }
    }

    const transactions = await transactionModel
      .find(filter)
      .sort({ createdAt: -1 })
      .populate("fromAccount", "currency")
      .populate("toAccount", "currency");

    return res.status(200).json({ transactions });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
}

// GET /api/dashboard/trends
// monthly credit vs debit trend for the logged in user
async function getPersonalTrends(req, res) {
  try {
    const accounts = await accountModel.find({ user: req.user._id });
    const accountIds = accounts.map((a) => a._id);

    const trends = await ledgerModel.aggregate([
      { $match: { account: { $in: accountIds } } },
      {
        $group: {
          _id: {
            year: { $year: "$createdAt" },
            month: { $month: "$createdAt" },
            type: "$type",
          },
          total: { $sum: "$amount" },
        },
      },
      { $sort: { "_id.year": 1, "_id.month": 1 } },
    ]);

    return res.status(200).json({ trends });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
}

// GET /api/dashboard/categories
// spending breakdown by category for the logged in user
async function getPersonalCategoryBreakdown(req, res) {
  try {
    const accounts = await accountModel.find({ user: req.user._id });
    const accountIds = accounts.map((a) => a._id);

    const breakdown = await transactionModel.aggregate([
      {
        $match: {
          fromAccount: { $in: accountIds },
          status: "COMPLETED",
        },
      },
      {
        $group: {
          _id: "$category",
          totalSpent: { $sum: "$amount" },
          count: { $sum: 1 },
        },
      },
      { $sort: { totalSpent: -1 } },
    ]);

    return res.status(200).json({ breakdown });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
}

module.exports = {
  getDashboard,
  getPersonalSummary,
  getPersonalTransactions,
  getPersonalTrends,
  getPersonalCategoryBreakdown,
};
