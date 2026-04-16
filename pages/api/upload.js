import formidable from "formidable";
import fs from "fs";
import path from "path";

export const config = {
  api: {
    bodyParser: false,
  },
};

export default function handler(req, res) {
  const uploadDir = path.join(process.cwd(), "public/uploads");

  if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
  }

  const form = formidable({
    uploadDir,
    keepExtensions: true,
    filename: (name, ext, part) => {
      const original = part.originalFilename || "";
      const extension = path.extname(original) || ext || ".jpg"; // ✅ FIX
      return Date.now() + extension;
    },
  });

  form.parse(req, (err, fields, files) => {
    if (err) return res.status(500).json({ error: err });

    const file = files.file[0];
    const fileName = path.basename(file.filepath);

    res.status(200).json({
      filePath: `/uploads/${fileName}`,
    });
  });
}