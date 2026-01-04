import mongoose from "mongoose";

const querySchema = mongoose.Schema(
  {
    title: {
      type: String,
      required: true
    },
    description: {
      type: String,
      required: true
    },
    progressStatus: {
      type: String,
      default: 'Open'
    },
    // Reply to the query to show to student
    reply: {
      type: String
    },
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Student'
    },
  },
  {
    timestamps: true,
    toObject: { virtuals: true },
    toJSON: { virtuals: true },
  }
);

const StudentQuery = mongoose.model("StudentQuery", querySchema);
export default StudentQuery;
