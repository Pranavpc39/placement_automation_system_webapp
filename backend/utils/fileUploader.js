import multer from "multer";
import * as fs from "fs-extra";

export const resumeUploader = multer({
  storage: multer.diskStorage({
    destination: function (req, file, cb) {
      const path = "./uploads/resumes/";
      fs.mkdirsSync(path);
      cb(null, path);
    },
    // Named after the student's id, never after text from the request, so a
    // request can't write outside this folder or over someone else's file
    filename: function (req, file, cb) {
      const studentId = req.student ? req.student._id : req.body.studentId;
      if (!/^[a-f0-9]{24}$/i.test(String(studentId))) {
        return cb(new Error("Unknown student"));
      }
      cb(null, `${studentId}_resume.pdf`);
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

const PHOTO_TYPES = { "image/png": "png", "image/jpeg": "jpg", "image/webp": "webp" };
export const PHOTO_FOLDER = "./uploads/profilePhoto/";

// The route checks who may upload before this runs; the file is named after
// the student's id, from the address, never after text in the request
export const profilePhotoUploader = multer({
  storage: multer.diskStorage({
    destination: function (req, file, cb) {
      fs.mkdirsSync(PHOTO_FOLDER);
      cb(null, PHOTO_FOLDER);
    },
    filename: function (req, file, cb) {
      const studentId = req.params.id;
      if (!/^[a-f0-9]{24}$/i.test(String(studentId))) {
        return cb(new Error("Unknown student"));
      }
      cb(null, `${studentId}_photo.${PHOTO_TYPES[file.mimetype]}`);
    },
  }),
  limits: {
    fileSize: 2 * 1024 * 1024,
  },
  fileFilter: function (req, file, cb) {
    if (PHOTO_TYPES[file.mimetype]) {
      cb(null, true);
    } else {
      cb(new Error("Upload a JPG, PNG or WebP photo"));
    }
  },
});

// No SVG: an SVG can carry scripts
const LOGO_TYPES = { "image/png": "png", "image/jpeg": "jpg", "image/webp": "webp" };

export const companyLogoUploader = multer({
  storage: multer.diskStorage({
    destination: function (req, file, cb) {
      const folder = "./uploads/companyLogos/";
      fs.mkdirsSync(folder);
      cb(null, folder);
    },
    filename: function (req, file, cb) {
      const companyId = req.params.id;
      if (!/^[a-f0-9]{24}$/i.test(String(companyId))) {
        return cb(new Error("Unknown company"));
      }
      cb(null, `${companyId}_logo.${LOGO_TYPES[file.mimetype]}`);
    },
  }),
  limits: {
    fileSize: 1024 * 1024,
  },
  fileFilter: function (req, file, cb) {
    if (LOGO_TYPES[file.mimetype]) {
      cb(null, true);
    } else {
      cb(new Error("Upload a PNG, JPG or WebP logo"));
    }
  },
});
