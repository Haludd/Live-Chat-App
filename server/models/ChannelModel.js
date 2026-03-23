import mongoose from "mongoose";
import User from "./UserModel.js";
const channelSchema = new mongoose.Schema({
    name:{
        type:String,
        required:true,
    },
    members:[
        {type:mongoose.Schema.ObjectId, ref:'Users', required:true},
    ], //mnembers is array because got a lot of members
    admin:{type:mongoose.Schema.ObjectId, ref:'Users', required:true},
    messages:[{
        type:mongoose.Schema.ObjectId, ref:'Messages', required:true
    }],

    createdAt:{
        type: Date,
        default: Date.now(),
    },

    updatedAt:{
        type: Date,
        default: Date.now(),
    },
});

channelSchema.pre("save", async function(){
    this.updatedAt = Date.now();
         //pre save u need to update
})

channelSchema.pre("findOneAndUpdate", async function(){
    this.set({updatedAt: Date.now()}) //this u need a function bevcause finbdone and update u need to pass in a function for it to work
})

const Channel = mongoose.model('channels', channelSchema)
export default Channel;
