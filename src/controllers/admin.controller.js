const userModel = require("../models/user.model");
const accountModel = require("../models/account.model");

// GET /api/admin/users
// get all users with their role and status
async function getAllUsers(req, res) {
  try {
    const users = await userModel
      .find({})
      .select("-password")
      .sort({ createdAt: -1 });

    return res.status(200).json({ users });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
}

// PUT /api/admin/users/:id/role
// promote or demote a user's role
async function updateUserRole(req, res) {
  try {
    const { id } = req.params;
    const { role } = req.body;

    if (!role) {
      return res.status(400).json({ message: "Role is required" });
    }

    const allowedRoles = ["user", "analyst", "admin"];
    if (!allowedRoles.includes(role)) {
      return res.status(400).json({
        message: `Role must be one of: ${allowedRoles.join(", ")}`,
      });
    }

    // prevent admin from changing their own role
    if (id === req.user._id.toString()) {
      return res.status(400).json({
        message: "You cannot change your own role",
      });
    }

    const updated = await userModel.findByIdAndUpdate(
      id,
      { role },
      { new: true, runValidators: true },
    );

    if (!updated) {
      return res.status(404).json({ message: "User not found" });
    }

    return res.status(200).json({
      message: `User role updated to ${role}`,
      user: {
        _id: updated._id,
        name: updated.name,
        email: updated.email,
        role: updated.role,
        status: updated.status,
      },
    });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
}

// PUT /api/admin/users/:id/status
// activate or deactivate a user
async function updateUserStatus(req, res) {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!status) {
      return res.status(400).json({ message: "Status is required" });
    }

    const allowedStatus = ["active", "inactive"];
    if (!allowedStatus.includes(status)) {
      return res.status(400).json({
        message: "Status must be either active or inactive",
      });
    }

    // prevent admin from deactivating themselves
    if (id === req.user._id.toString()) {
      return res.status(400).json({
        message: "You cannot change your own status",
      });
    }

    const updated = await userModel.findByIdAndUpdate(
      id,
      { status },
      { new: true, runValidators: true },
    );

    if (!updated) {
      return res.status(404).json({ message: "User not found" });
    }

    return res.status(200).json({
      message: `User status updated to ${status}`,
      user: {
        _id: updated._id,
        name: updated.name,
        email: updated.email,
        role: updated.role,
        status: updated.status,
      },
    });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
}

// GET /api/admin/accounts
// get all accounts across all users
async function getAllAccounts(req, res) {
  try {
    const accounts = await accountModel
      .find({})
      .populate("user", "name email role status")
      .sort({ createdAt: -1 });

    return res.status(200).json({ accounts });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
}

// PUT /api/admin/accounts/:id/status
// freeze, unfreeze, or close an account
async function updateAccountStatus(req, res) {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!status) {
      return res.status(400).json({ message: "Status is required" });
    }

    const allowedStatus = ["ACTIVE", "FROZEN", "CLOSED"];
    if (!allowedStatus.includes(status)) {
      return res.status(400).json({
        message: "Status must be either ACTIVE, FROZEN or CLOSED",
      });
    }

    const updated = await accountModel.findByIdAndUpdate(
      id,
      { status },
      { new: true, runValidators: true },
    );

    if (!updated) {
      return res.status(404).json({ message: "Account not found" });
    }

    return res.status(200).json({
      message: `Account status updated to ${status}`,
      account: updated,
    });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
}

module.exports = {
  getAllUsers,
  updateUserRole,
  updateUserStatus,
  getAllAccounts,
  updateAccountStatus,
};
