import asyncHandler from "express-async-handler";
import jwt from "jsonwebtoken";
import Admin from "../models/adminModel.js";

const protect = asyncHandler(async (req, res, next) => {
  //   const token = req.header("Authorization").replace("Bearer ", "");
  const authHeader = req.header("Authorization") || "";
  const token = authHeader.startsWith("Bearer ") ? authHeader.substring(7) : null;
  if (token) {
    try {
      const jwtPayload = jwt.verify(token, process.env.JWT_SECRET);

      // select method removes the password field from the user
      const admin = await Admin.findById(jwtPayload.id).select("-password");
      if (admin) {
        req.admin = admin;
        next();
      } else {
        res.status(401);
        throw new Error("Not authorised, illegal token");
      }
    } catch (error) {
      res.status(401);
      throw new Error("Not authorised, illegal token");
    }
  } else {
    res.status(401);
    throw new Error("Not authorized, no token");
  }
});

export { protect };
