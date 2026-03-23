import { Router } from "express";
import { verifyToken } from "../middlewear/AuthMiddleware.js";
import { createChannel, getUserChannels, getChannelMessages } from "../controllers/ChannelController.js";


const channelRoutes = Router();

channelRoutes.post('/create-channel', verifyToken, createChannel)
channelRoutes.get('/get-user-channels', verifyToken, getUserChannels)
channelRoutes.get('/get-channel-messages/:channelId', verifyToken, getChannelMessages) //: means its dynamic means the channelId can be different like which channel they select
export default channelRoutes