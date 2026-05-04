import multer from "multer";

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 100 * 1024 * 1024, // 100MB file size limit
  },
  fileFilter: (req, file, cb) => {
    const isAllowed = /^(image|video|audio)\//.test(file.mimetype);
    if (isAllowed) {
      cb(null, true);
    } else {
      cb(new Error("Unsupported file type. Accepts image, video, or audio only."), false);
    }
  },
});

export default upload;