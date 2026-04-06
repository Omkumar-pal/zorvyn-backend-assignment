const mongoose = require("mongoose");
const bcrypt = require("bcrypt");

const userSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      required: [true, "Email is required"],
      trim: true,
      lowercase: true,
      match: [/^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/],
      unique: [true, "Email already exists."],
    },
    name: {
      type: String,
      required: [true, "Name is required"],
    },
    password: {
      type: String,
      required: [true, "Password is required"],
      minLength: [6, "Password should contain more than 6 letters"],
      select: false,
    },
    role: {
      type: String,
      enum: {
        values: ["user", "analyst", "admin"],
        message: "Role can be either user, analyst or admin",
      },
      default: "user",
    },
    status: {
      type: String,
      enum: {
        values: ["active", "inactive"],
        message: "Status can be either active or inactive",
      },
      default: "active",
    },
    systemUser: {
      type: Boolean,
      default: false,
      immutable: true,
      select: false,
    },
  },
  {
    timestamps: true,
  },
);

userSchema.pre("save", async function (next) {
  if (!this.isModified("password")) {
    return next;
  }
  const hash = await bcrypt.hash(this.password, 10);
  this.password = hash;
  return next;
});

userSchema.methods.comparePassword = async function (password) {
  return await bcrypt.compare(password, this.password);
};

const userModel = mongoose.model("user", userSchema);
module.exports = userModel;
