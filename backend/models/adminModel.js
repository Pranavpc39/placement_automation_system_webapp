import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const adminSchema = mongoose.Schema(
  {
    name: {
      type: String,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    // Saved as a bcrypt hash, see the pre-save hook below
    password: {
      type: String,
      required: true,
    },
  },
  { timestamps: true }
);

// Methods which leave on the instance i.e Instance methods
// i.e. user.<method_name>
adminSchema.methods.matchPassword = function (enteredPassword) {
  const user = this;
  return bcrypt.compareSync(enteredPassword, user.password);
};

// Hash the password whenever it is set or changed
adminSchema.pre("save", async function (next) {
  if (this.isModified("password")) {
    this.password = await bcrypt.hash(this.password, 10);
  }
  next();
});

const Admin = mongoose.model("Admin", adminSchema);
export default Admin;
