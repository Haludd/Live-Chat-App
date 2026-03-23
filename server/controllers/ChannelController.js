import Channel from "../models/ChannelModel.js";
import User from "../models/UserModel.js";
import mongoose from "mongoose";
export const createChannel = async (request, response, next) => {

    try{
        const {name, members} = request.body; //posted from create channel name of channel and the members
        const userId = request.userId; //this is foir the admin
        const admin = await User.findById(userId);

        if(!admin){
            return response.status(400).send('Admin User Not Found')
        }

        const validMembers = await User.find({_id: {$in : members}}) //find all valid users where _id = members's id
        
        if(validMembers.length !== members.length){
            return response.status(400).send('Some members are not valid users.')
        }

        const newChannel = new Channel({
            name, members, admin:userId
        })

        await newChannel.save();
        return response.status(201).json({channel: newChannel})

    }catch (error){
        console.log({error});
        return response.status(500).send("Internal Server Error");
    }
} 

export const getUserChannels = async (request, response, next) => {

    try{
        const userId = new mongoose.Types.ObjectId(request.userId);
        const channels = await Channel.find({
            $or : [{admin:userId}, {members:userId}]
        }).sort({updatedAt:-1});

        return response.status(200).json({channels})
    }catch (error){
        console.log({error});
        return response.status(500).send("Internal Server Error");
    }
} 

export const getChannelMessages = async (request, response, next) => {

    try{
        const {channelId} = request.params; //request param is used to take the stuff behind the dynamic part of the link/url in the channel routes so it knows which channel to take the data freom
        const channel = await Channel.findById(channelId).populate({path:'messages', populate: {path:'sender', select: 'firstName lastName email _id image color'}}) //first populate get messages array from channel, second populate is for each message populate the sender field //path is required when u do these nested populate stuff because it needs to know the pathway 

        if(!channel){
            return response.status(404).send('Channel Not Found.')
        }
        const messages = channel.messages
        return response.status(200).json({messages})
    }catch (error){
        console.log({error});
        return response.status(500).send("Internal Server Error");
    }
} 
