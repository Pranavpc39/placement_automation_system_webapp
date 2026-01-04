import mongoose from "mongoose";

const placedStudentSchema = mongoose.Schema(
  {
    job: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Job",
    },
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Student",
    },
  },
  {
    unique: true,
    timestamps: true,
    toObject: { virtuals: true },
    toJSON: { virtuals: true },
  }
);


const PlacedStudent = mongoose.model("PlacedStudent", placedStudentSchema);
export default PlacedStudent;
