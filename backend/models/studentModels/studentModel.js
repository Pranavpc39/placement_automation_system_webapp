import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import jwt from 'jsonwebtoken'

const studentSchema = mongoose.Schema(
  {
    // Name details
    name: {
      firstName: {
        type: String,
        required: true,
      },
      middleName: {
        type: String,
        required: true,
      },
      lastName: {
        type: String,
        required: true,
      },
    },
    email: {
      type: String,
      required: true,
      unique: true,
    },

    collegeRegistrationNumber: {
      type: String,
      required: true,
    },
    // Year of engineering
    currentYear: {
      type: Number,
      required: true,
      validate(value) {
        if (value < 0 || value > 4) {
          throw new Error("Value need to be between 1-4");
        }
      },
    },
    division: {
      type: Number,
      required: true,
    },
    rollNumber: {
      type: Number,
      required: true,
    },
    mobileNumber: {
      type: Number,
      required: true,
      unique: true,
    },
    gender: {
      type: String,
      required: true,
    },
    password: {
      type: String,
      required: true,
    },
    isPlaced: {
      type: Boolean,
      default: false,
    },
    isPlacedDream: {
      type: Boolean,
      default: false,
    },
    resume: {
      type: String,
    },
    companyPlaced: {
      type: String,
    },
    jobRole: {
      type: String
    },
    compensation: {
      type: Number
    },
    internalResumeFolderPath: {
      type: String
    },
    // Where the profile photo is kept, e.g. uploads/profilePhoto/<id>_photo.jpg
    profilePhotoPath: {
      type: String
    }
  },
  { toObject: { virtuals: true }, toJSON: { virtuals: true }, timestamps: true }
);
studentSchema.virtual("academicDetails", {
  ref: "StudentAcademicDetails",
  localField: "_id",
  foreignField: "owner",
});
studentSchema.virtual("personalDetails", {
  ref: "StudentPersonalDetails",
  localField: "_id",
  foreignField: "owner",
});
studentSchema.virtual("addressDetails", {
  ref: "StudentAddressDetails",
  localField: "_id",
  foreignField: "owner",
});
studentSchema.virtual("jobApplications", {
  ref: "JobApplication",
  localField: "_id",
  foreignField: "student",
});

// Methods which leave on the instance i.e Instance methods
// i.e. user.<method_name>
studentSchema.methods.matchPassword = async function (enteredPassword) {
  const user = this;
  return await bcrypt.compare(enteredPassword, user.password);
};

// Methods which leave on the instance i.e Instance methods
// i.e. user.<method_name>
studentSchema.statics.matchToken = async function (token) {
  // Verify the provided token
  try {
    const jwtPayload = jwt.verify(token, process.env.JWT_SECRET)
    return jwtPayload.id
  }
  catch(error) {
    throw new Error(error)
  }
};

// Overriding the toJSON method that express calls when we res.send an object
// That is express converts any object send to JSON using toJSON method which we can override
studentSchema.methods.toJSON = function () {
  const user = this;
  const userObject = user.toObject();


  delete userObject.password;
  return userObject;
};


// studentSchema.pre("save", async function (next) {
//   const user = this;
//   if (user.isModified("password")) {
//     user.password = bcrypt.hashSync(user.password);
//   }
// });

const Student = mongoose.model("Student", studentSchema);
export default Student;
