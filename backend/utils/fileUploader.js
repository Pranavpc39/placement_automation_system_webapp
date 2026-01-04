import multer from "multer";
import * as fs from "fs-extra";

export const resumeUploader = multer({
  storage: multer.diskStorage({
    destination: function (req, file, cb) {
      const path = "./uploads\\resumes\\";
      fs.mkdirsSync(path);
      cb(null, path);
    },
    filename: function (req, file, cb) {
      console.log("Filename", file);
      cb(
        null,
        `${req.body.collegeRegistrationNumber}_${req.body.firstName}_resume.pdf`
      );
    },
  }),
  limits: {
    fieldSize: 1024 * 1024 * 1024,
  },
  fileFilter: function (req, file, cb) {
    if (file.mimetype === "application/pdf") {
      cb(null, true);
    } else {
      return cb(new Error("Please upload a pdf"));
    }
  },
});

export const profilePhotoUploader = multer({
  storage: multer.diskStorage({
    destination: function (req, file, cb) {
      const path = "./uploads/profilePhoto/";
      fs.mkdirsSync(path);
      cb(null, path);
    },
    filename: function (req, file, cb) {
      cb(
        null,
        `${req.body.collegeRegistrationNumber}_${req.body.firstName}_profile_photo.png`
      );
    },
  }),
  limits: {
    fieldSize: 1024 * 1024,
  },
  fileFilter: function (req, file, cb) {
    if (file.mimetype === "application/png") {
      cb(null, true);
    } else {
      return cb(new Error("Please upload a png"));
    }
  },
});