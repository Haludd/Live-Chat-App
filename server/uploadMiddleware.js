import { CloudinaryStorage } from 'multer-storage-cloudinary';
import multer from 'multer';
import cloudinary from './cloudinaryConfig.js';

const profileStorage = new CloudinaryStorage({
  cloudinary,
  params: {
    folder: 'profile_pictures',
    allowed_formats: ['jpg', 'jpeg', 'png', 'webp'],
  },
});

const fileStorage = new CloudinaryStorage({
  cloudinary,
  params: {
    folder: 'files',
    resource_type: 'auto',
    public_id: (req, file) => `${file.originalname.split('.')[0]}`,
  },
});


export const uploadProfile = multer({ storage : profileStorage }); //tell multer what config of Cloudinary Storage to save it in 
export const upload = multer({ storage : fileStorage });