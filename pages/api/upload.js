import formidable from "formidable";
import fs from "fs";
import path from "path";
//formidable → handle file upload
//fs → work with files/folders
//path → handle file paths

export const config = {
  api: {
    bodyParser: false,
  },
};
// need raw data from customer(paymeny ss)

export default function handler(req, res) {
  const uploadDir = path.join(process.cwd(), "public/uploads");

  if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
  }
//Set folder: /public/uploads
//Create folder if not exists why- to upload the iamge 

  const form = formidable({
    uploadDir,
    keepExtensions: true,
//save file in uploadDir

    filename: (name, ext, part) => {
      const original = part.originalFilename || "";
      const extension = path.extname(original) || ext || ".jpg"; // ✅ FIX
      return Date.now() + extension;
    },
  //remane file using timestamp(extname) why ti prevent duplication file name
  });

  form.parse(req, (err, fields, files) => 
    //read the incoming customer ss file
    {
    if (err) return res.status(500).json({ error: err });
    // error upload file why (need to be png/jpg)

    const file = files.file[0];
    const fileName = path.basename(file.filepath);
    // extract the file name 

    res.status(200).json({
      filePath: `/uploads/${fileName}`,
    });
  });
  //send file to the frontend for the admin to check
}