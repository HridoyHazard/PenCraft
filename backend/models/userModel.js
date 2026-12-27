import mongoose from "mongoose";
import bcrypt from "bcryptjs";

export const DEFAULT_AVATAR = "/images/avatar-default.svg";

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
      minlength: [2, "Name must be at least 2 characters"],
      maxlength: [60, "Name must be 60 characters or fewer"],
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      trim: true,
      maxlength: [254, "Email must be 254 characters or fewer"],
    },
    password: {
      type: String,
      required: [true, "Password is required"],
      select: false,
    },
    bio: {
      type: String,
      default: "Hello, I'm new here!",
      maxlength: [300, "Bio must be 300 characters or fewer"],
    },
    avatar: {
      type: String,
      default: DEFAULT_AVATAR,
      maxlength: [500, "Avatar must be 500 characters or fewer"],
    },
  },
  {
    timestamps: true,
  }
);

// Match a user-entered password against the stored bcrypt hash.
userSchema.methods.matchPassword = function matchPassword(enteredPassword) {
  if (!this.password) return Promise.resolve(false);
  return bcrypt.compare(enteredPassword, this.password);
};

// Only hash when the password actually changes. The previous implementation
// continued after next(), re-hashing the hash on every profile save.
userSchema.pre("save", async function hashPassword() {
  if (!this.isModified("password")) return;

  const salt = await bcrypt.genSalt(12);
  this.password = await bcrypt.hash(this.password, salt);
});

userSchema.methods.toPrivateJSON = function toPrivateJSON() {
  return {
    _id: this._id,
    name: this.name,
    email: this.email,
    bio: this.bio,
    avatar: this.avatar || DEFAULT_AVATAR,
  };
};

const User = mongoose.model("User", userSchema);

export default User;
