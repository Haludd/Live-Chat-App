// What happens when we sign up should be written here

import { compare } from "bcrypt";
import User from "../models/UserModel.js";
import jwt from "jsonwebtoken"
import {renameSync, unlinkSync} from 'fs'
const maxAge = 3 * 24 * 60 * 60 * 1000; //This is just calculating the token's expiry time in milliseconds:
// sign creates a token from ur data , email and userID is the data u wanna store inside the token, JWT_KEY is the encryption and expiry date
// never store sensitive data in JWT Token because it is not really encrypted it is only signed
// A token is basically a pass for u to go to protected pages, like get messages
// When u login ur token is stored in the browser then it is used when u wanna request something
//JWT is added to ur data so that the encryption has ur JWT key and the hackers cant produce a fake token
const createToken = (email, userId) => {
    return jwt.sign({email, userId}, process.env.JWT_KEY, {expiresIn:maxAge})
}
// request response next is like from the express library it will automatically provide these 3 params when POST signup is called next means where this function is gonna go to next, maybe the middlewear to check?>

export const signup = async (request, response, next) => {
    try{
        const {email, password} = request.body; //when users sign up and send data to server the data gets attached to request as body
        if(!email || !password){
            return response.status(400).send("Email and Password is required.")
        }
        const user = await User.create({email, password}); //create a user with this in the db
        response.cookie('jwt', createToken(email, user.id), {
            maxAge,
            secure:true,
            sameSite:'None' //allows cookies to be sent across different domains
        }); //jwt is the name of the cookie so u can get request.cookies.jwt it will return the cookie
        return response.status(201).json({user:{
            id:user.id,
            email:user.email,
            profileSetup: user.profileSetup,

        }}) //sent this back to frontend so it can make future request
    }catch (error){
        console.log({error});
        return response.status(500).send("Internal Server Error");
    }
}

export const login = async (request, response, next) => {
    try{
        const {email, password} = request.body; //when users sign up and send data to server the data gets attached to request as body
        if(!email || !password){
            return response.status(400).send("Email and Password is required.")
        }
        const user = await User.findOne({email}); //create a user with this in the db
        if(!user){
            return response.status(404).send("User with the given email not found");
        }
        const auth = await compare(password, user.password) //telling bcrypt to compare password
        if(!auth){
            return response.status(400).send("Password is incorrect");
        }

        response.cookie('jwt', createToken(email, user.id), {
            maxAge,
            secure:true,
            sameSite:'None' //allows cookies to be sent across different domains
        }); //jwt is the name of the cookie so u can get request.cookies.jwt it will return the cookie
        return response.status(200).json({user:{
            id:user.id,
            email:user.email,
            profileSetup: user.profileSetup,
            firstName:user.firstName,
            lastName:user.lastName,
            image:user.image,
            color:user.color,
        }}) //sent this back to frontend so it can make future request
    }catch (error){
        console.log({error});
        return response.status(500).send("Internal Server Error");
    }
}

export const getUserInfo = async (request, response, next) => {

    try{
        //console.log(request.userId); //this is from the middle wear lmao
        const userData = await User.findById(request.userId);
        if(!userData) return response.status(404).send("User with the given id not found");

        return response.status(200).json({
            id:userData.id,
            email:userData.email,
            profileSetup: userData.profileSetup,
            firstName:userData.firstName,
            lastName:userData.lastName,
            image:userData.image,
            color:userData.color,
        }) //sent this back to frontend when the userdata is valid

    }catch (error){
        console.log({error});
        return response.status(500).send("Internal Server Error");
    }
} 

export const updateProfile = async (request, response, next) => {

    try{
        const { userId } = request;
        const { firstName, lastName, color } = request.body;
        if(!firstName || !lastName){
            return response.status(404).send("FirstName LastName and Color is required.");
        }
        //console.log(request.userId); //this is from the middle wear lmao
        const userData = await User.findByIdAndUpdate(request.userId, {
            firstName, lastName, color, profileSetup:true
        }, {returnDocument: 'after', runValidators: true}); //new : true means return the updated user to the front end, runValidators ensure data passes your schema rules
        if(!userData) return response.status(404).send("User with the given id not found");

        return response.status(200).json({
            id:userData.id,
            email:userData.email,
            profileSetup: userData.profileSetup,
            firstName:userData.firstName,
            lastName:userData.lastName,
            image:userData.image,
            color:userData.color,
        }) //sent this back to frontend when the userdata is valid

    }catch (error){
        console.log({error});
        return response.status(500).send("Internal Server Error");
    }
} 


export const addProfileImage = async (request, response, next) => {

    try{
        if(!request.file){
            return response.status(400).send("File is required")
        }

        const date = Date.now();
        let fileName = "uploads/profile/" + date + request.file.originalname;
        renameSync(request.file.path, fileName); //change the original ugly name which is file path to the new one
        const updatedUser = await User.findByIdAndUpdate(request.userId, {image: fileName}, {returnDocument: 'after', runValidators:true})

        return response.status(200).json({
            image:updatedUser.image,
        }) //sent this back to frontend when the userdata is valid

    }catch (error){
        console.log({error});
        return response.status(500).send("Internal Server Error");
    }
} 


export const removeProfileImage = async (request, response, next) => {

    try{
        const { userId } = request;
        const user = await User.findById(userId);
        if(!user){
            return response.status(404).send("User not found");
        }

        if(user.image){
            unlinkSync(user.image); //unlinksync deletes a file from the server
        }

        user.image = null;
        await user.save(); //can immediately save it 
        

        return response.status(200).send("Profile image removed successfully")

    }catch (error){
        console.log({error});
        return response.status(500).send("Internal Server Error");
    }
} 

export const logout = async (request, response, next) => {

    try{
        response.cookie('jwt', '', {maxAge:1, secure:true, sameSite:'None'}) //u replace what is written on it, instead of jwt now its nothing, then maxage = 1
        return response.status(200).send("Logout successful.")

    }catch (error){
        console.log({error});
        return response.status(500).send("Internal Server Error");
    }
} 

