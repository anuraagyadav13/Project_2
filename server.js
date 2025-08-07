import express from 'express';
import mongoose from "mongoose";
import multer from 'multer';
import path from 'path';
import { v2 as cloudinary } from 'cloudinary';
import { fileURLToPath } from 'url';
import { dirname } from 'path';

const app = express();
const port = 1000;

// Setup EJS view engine
app.set("view engine", "ejs");

// Fix for __dirname in ES Modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Static folder for serving files
app.use(express.static(path.join(__dirname, 'public')));

// Mongoose connection
mongoose.connect(
  'mongodb+srv://anutechx2707:CSbNs9v9QjJYtL2U@cluster0.ockiyc0.mongodb.net/',
  { dbName: 'NodeJsMasteryCourse' }
).then(() => console.log('MongoDB Connected..!'))
 .catch(err => console.log(err));

// Cloudinary config
cloudinary.config({ 
  cloud_name: 'ddom5a1vl', 
  api_key: '539658454876842', 
  api_secret: 'gzLCimkF2nwSANCHsqFLGPQok9I' 
});

// Multer config
const storage = multer.diskStorage({
  destination: './public/uploads',
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + path.extname(file.originalname);
    cb(null, file.fieldname + '-' + uniqueSuffix);
  },
});
const upload = multer({ storage });

// Mongoose Schema
const imageSchema = new mongoose.Schema({
  fileName: String,
  public_id: String,
  imgUrl: String
});
const File = mongoose.model("cloudinary", imageSchema);

// Routes
app.get("/", (req, res) => {
  res.render("index.ejs", { url: null });
});

app.post("/upload", upload.single('file'), async (req, res) => {
  try {
    const cloudinaryRes = await cloudinary.uploader.upload(req.file.path, {
      folder: "NODEJS"
    });

    const dbEntry = await File.create({
      fileName: req.file.originalname,
      public_id: cloudinaryRes.public_id,
      imgUrl: cloudinaryRes.secure_url
    });

    res.render("index.ejs", { url: cloudinaryRes.secure_url });
  } catch (error) {
    console.error("Upload error:", error);
    res.status(500).send("Upload failed");
  }
});

app.listen(port, () => console.log(`Running on port: ${port}`));
