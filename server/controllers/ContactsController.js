import User from "../models/UserModel.js";
import Message from '../models/MessageModel.js'
import mongoose from "mongoose";
export const searchContacts = async (request, response, next) => {

    try{
        const { searchTerm } = request.body;

        if(searchTerm === undefined || searchTerm === null){
            return response.status(400).send('searchTerm is required.')
        }

        const sanitizedSearchTerm = searchTerm.replace(
            /[.*+?^${}()|[\]\\]/g,
            "\\$&"
        ); //This is really important because it protects u from malicious users that wanna inject code. 

        //regex is regular expression basically it turns into a lot of recommendations for u when u do mongodb search
        const regex = new RegExp(sanitizedSearchTerm, 'i') //i is case insensitive

        const contacts = await User.find({
            $and: [{_id: {$ne: request.userId}} , {
              $or: [{firstName: regex}, {lastName: regex}, {email: regex}]  
            }]
        }) //make sure current user is not in the find contact list// the or is there to take in everything like u search something it will take into consideration firstname lastname and email

        return response.status(200).json({contacts});
    }catch (error){
        console.log({error});
        return response.status(500).send("Internal Server Error");
    }
} 


export const getContactsForDMList = async (request, response, next) => {

    try{
        let {userId} = request;
        userId = new mongoose.Types.ObjectId(userId);

        const contacts = await Message.aggregate([ //aggregate means run this data through a series of steps
            {$match:{
                $or:[{sender:userId}, {recipient:userId}], //find data that matches these, give all DMS that involve this user
            }},

            {
                $sort:{timestamp: -1}, //sort by newest
            },
            {$group:{
                _id:{
                    $cond:{
                        if:{$eq:["$sender", userId]}, //group by condition  if sender == userId then u give recipient else u give sender object //u need the string here $sender because u want the actual value 
                        then:"$recipient",
                        else:"$sender",
                    },
                },
                lastMessageTime:{$first:'$timestamp'}, //group also take the timestamp too
            }
            },
            {$lookup:{
                from :"users",
                localField:'_id', //take id from our current result
                foreignField:'_id', //compare local id to the User table Id
                as:'contactInfo' //store result in a field called contactInfo
            }},{
                $unwind:'$contactInfo', //unwind unpacks the contactInfo array into a single object
            },
            {
                $project:{ //only give me these specific fields, 1 means i want it 
                    _id:1,
                    lastMessageTime:1,
                    email:'$contactInfo.email', //these cant be one because its not in the top level contactInfo same level as _id, lastMessageTime
                    firstName:'$contactInfo.firstName',
                    lastName:'$contactInfo.lastName',
                    image:'$contactInfo.image',
                    color:'$contactInfo.color',
                }
            },
            {
                $sort:{lastMessageTime:-1}
            },
        ]
    )

        return response.status(200).json({contacts});
    }catch (error){
        console.log({error});
        return response.status(500).send("Internal Server Error");
    }
} 

export const getAllContacts = async (request, response, next) => {

    try{
        const users = await User.find({_id:{$ne:request.userId}}, 'firstName lastName _id email'); //find all the contacts except for the user and only need firstname last and and id

        const contacts = users.map((user) => ({
            label: user.firstName ? `${user.firstName} ${user.lastName}` : user.email,
            value: user._id
        }))
        return response.status(200).json({contacts});
    }catch (error){
        console.log({error});
        return response.status(500).send("Internal Server Error");
    }
} 