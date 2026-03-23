import mongoose from "mongoose";
import { genSalt, hash } from "bcrypt";

const userSchema = new mongoose.Schema({
    email:{
        type:String,
        required:[true, 'Email is Required.'],
        unique:true,
    },

    password:{
        type:String,
        required:[true, 'Password is Required.'],
    },

    firstName:{
        type:String,
        required:false
    },

    lastName:{
        type:String,
        required:false
    },

    image:{
        type:String,
        required: false,
    },

    color:{
        type:Number,
        required: false,
    },
    
    profileSetup:{
        type:Boolean,
        default:false,
    },
});

// .pre is before u do something, 'save' means specifically before u save the user in the db
// await is wait for gensalt to finish then continue 
// this represents the current user being saved
// next will continue the application 
// async means wait for this operation to be done then move on
userSchema.pre("save", async function(){
    const salt = await genSalt();
    this.password = await hash(this.password, salt);
});

//mongoose.model literally builds a usable model out of ur User, it allows u to do .findone, .create() ....
//Users will be the name of the collection and userSchema is passed in to know the shape of the data
const User = mongoose.model("Users", userSchema);

export default User;