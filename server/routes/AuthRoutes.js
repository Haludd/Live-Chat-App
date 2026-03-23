import { Router } from "express";
import { signup, login, getUserInfo, updateProfile, addProfileImage, removeProfileImage, logout} from "../controllers/AuthController.js";
import { verifyToken } from "../middlewear/AuthMiddleware.js";
import multer from "multer";
import { uploadProfile } from '../uploadMiddleware.js';

const authRoutes = Router(); //Router() creates a mini router, a container to group related routes together
//when a form is submitted, and the url is /signup then it will run signup function
//multer is used to change images to binary so it can be sent to backend to store in server 
authRoutes.post("/signup", signup);
authRoutes.post("/login", login);
authRoutes.get("/user-info", verifyToken, getUserInfo);
authRoutes.post('/update-profile', verifyToken, updateProfile)
authRoutes.post("/add-profile-image", verifyToken, uploadProfile.single('profile-image'), addProfileImage);
authRoutes.delete("/remove-profile-image", verifyToken, removeProfileImage)
// before u get to userInfo function u have to pass through the verify token function thats why its called middlewear just remember to call next function at the end of middlewear
authRoutes.post('/logout', logout)
export default authRoutes;