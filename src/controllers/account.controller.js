const accountModel = require("../models/account.model");

async function createAccountController(req, res) {
  try {
    const account = await accountModel.create({ user: req.user._id });
    res.status(201).json({ account });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
}

async function getUserAccountsController(req, res) {
  try {
    const accounts = await accountModel.find({ user: req.user._id });
    res.status(200).json({ accounts });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
}

async function getAccountBalanceController(req, res) {
  try {
    const { accountId } = req.params;
    const account = await accountModel.findOne({
      _id: accountId,
      user: req.user._id,
    });

    if (!account) {
      return res.status(404).json({ message: "Account not found" });
    }

    const balance = await account.getBalance();
    res.status(200).json({ accountId: account._id, balance });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
}

module.exports = {
  createAccountController,
  getUserAccountsController,
  getAccountBalanceController,
};
