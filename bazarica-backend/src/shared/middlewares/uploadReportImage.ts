import multer from "multer";
import { reportStorage } from "../../config/cloudinary.js";

export const uploadReportImage = multer({
  storage: reportStorage,
});
