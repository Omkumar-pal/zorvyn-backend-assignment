const transactionModel = require("../models/transaction.model");
const ledgerModel = require("../models/ledger.model");
const accountModel = require("../models/account.model");
const userModel = require("../models/user.model");

// GET /api/analytics/revenue
// total company-wide credits and debits
async function getCompanyRevenue(req, res) {
  try {
    const [result] = await ledgerModel.aggregate([
      {
        $group: {
          _id: null,
          totalCredit: {
            $sum: { $cond: [{ $eq: ["$type", "CREDIT"] }, "$amount", 0] },
          },
          totalDebit: {
            $sum: { $cond: [{ $eq: ["$type", "DEBIT"] }, "$amount", 0] },
          },
          totalTransactions: { $sum: 1 },
        },
      },
    ]);

    return res.status(200).json({
      totalCredit: result?.totalCredit || 0,
      totalDebit: result?.totalDebit || 0,
      netFlow: (result?.totalCredit || 0) - (result?.totalDebit || 0),
      totalTransactions: result?.totalTransactions || 0,
    });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
}

// GET /api/analytics/trends
// monthly transaction volume across all users
async function getCompanyTrends(req, res) {
  try {
    const trends = await ledgerModel.aggregate([
      {
        $group: {
          _id: {
            year: { $year: "$createdAt" },
            month: { $month: "$createdAt" },
            type: "$type",
          },
          total: { $sum: "$amount" },
          count: { $sum: 1 },
        },
      },
      { $sort: { "_id.year": 1, "_id.month": 1 } },
    ]);

    return res.status(200).json({ trends });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
}

// GET /api/analytics/categories
// where all money is going company wide
async function getCompanyCategoryBreakdown(req, res) {
  try {
    const breakdown = await transactionModel.aggregate([
      { $match: { status: "COMPLETED" } },
      {
        $group: {
          _id: "$category",
          totalAmount: { $sum: "$amount" },
          count: { $sum: 1 },
        },
      },
      { $sort: { totalAmount: -1 } },
    ]);

    return res.status(200).json({ breakdown });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
}

// GET /api/analytics/top-spenders
// users who have spent the most
async function getTopSpenders(req, res) {
  try {
    const topSpenders = await transactionModel.aggregate([
      { $match: { status: "COMPLETED" } },
      {
        $lookup: {
          from: "accounts",
          localField: "fromAccount",
          foreignField: "_id",
          as: "accountInfo",
        },
      },
      { $unwind: "$accountInfo" },
      {
        $group: {
          _id: "$accountInfo.user",
          totalSpent: { $sum: "$amount" },
          transactionCount: { $sum: 1 },
        },
      },
      { $sort: { totalSpent: -1 } },
      { $limit: 10 },
      {
        $lookup: {
          from: "users",
          localField: "_id",
          foreignField: "_id",
          as: "userInfo",
        },
      },
      { $unwind: "$userInfo" },
      {
        $project: {
          _id: 1,
          totalSpent: 1,
          transactionCount: 1,
          "userInfo.name": 1,
          "userInfo.email": 1,
        },
      },
    ]);

    return res.status(200).json({ topSpenders });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
}

// GET /api/analytics/users/:id/summary
// full summary of any specific user — for analyst to drill in
async function getUserSummary(req, res) {
  try {
    const { id } = req.params;

    const user = await userModel.findById(id);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const accounts = await accountModel.find({ user: id });
    const accountIds = accounts.map((a) => a._id);

    // balance per account
    const accountsWithBalance = await Promise.all(
      accounts.map(async (account) => {
        const balance = await account.getBalance();
        return {
          _id: account._id,
          status: account.status,
          currency: account.currency,
          balance,
        };
      }),
    );

    // total credit and debit across all accounts
    const [ledgerSummary] = await ledgerModel.aggregate([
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

    // category breakdown for this user
    const categoryBreakdown = await transactionModel.aggregate([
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

    // last 5 transactions
    const recentTransactions = await transactionModel
      .find({
        $or: [
          { fromAccount: { $in: accountIds } },
          { toAccount: { $in: accountIds } },
        ],
        status: "COMPLETED",
      })
      .sort({ createdAt: -1 })
      .limit(5);

    return res.status(200).json({
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        status: user.status,
      },
      accounts: accountsWithBalance,
      summary: {
        totalCredit: ledgerSummary?.totalCredit || 0,
        totalDebit: ledgerSummary?.totalDebit || 0,
        netBalance:
          (ledgerSummary?.totalCredit || 0) - (ledgerSummary?.totalDebit || 0),
      },
      categoryBreakdown,
      recentTransactions,
    });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
}

module.exports = {
  getCompanyRevenue,
  getCompanyTrends,
  getCompanyCategoryBreakdown,
  getTopSpenders,
  getUserSummary,
};
