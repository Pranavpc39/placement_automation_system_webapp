import mongoose from "mongoose";

const studentPersonalDetailsSchema = mongoose.Schema(
  {
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      ref: "Student",
    },
    alternateEmail: {
      type: String,
      required: true,
    },
    dateOfBirth: {
      type: Date,
      required: true,
    },
    aadharNumber: {
      type: Number,
    },
    // A PAN has letters, like ABCDE1234F
    pancardNumber: {
      type: String,
    },
    prnNumber: {
      type: String,
    },
  },
  {
    timestamps: true,
  }
);

const StudentPersonalDetails = mongoose.model(
  "StudentPersonalDetails",
  studentPersonalDetailsSchema
);
export default StudentPersonalDetails;
