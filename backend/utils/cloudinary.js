import pkg from 'cloudinary';
import dotenv from 'dotenv';

dotenv.config();

const { v2: cloudinary } = pkg;
console.log(process.env.CLOUD_NAME);

cloudinary.config({
  cloud_name: process.env.CLOUD_NAME,  
  api_key: process.env.API_KEY,
  api_secret: process.env.API_SECRET
  
});

export default cloudinary;