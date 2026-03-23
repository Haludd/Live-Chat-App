import { Router } from 'express';
import { verifyToken } from '../middlewear/AuthMiddleware.js';
import { getMessages, uploadFile } from '../controllers/MessagesController.js';
import { upload } from '../uploadMiddleware.js';
const messagesRoutes = Router();
messagesRoutes.post('/get-messages', verifyToken, getMessages)
messagesRoutes.post('/upload-file', verifyToken, upload.single('file'), uploadFile)
export default messagesRoutes