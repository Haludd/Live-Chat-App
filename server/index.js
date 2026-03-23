import express from "express"
import dotenv from  "dotenv"
import cors from "cors"
import cookieParser from "cookie-parser"
import mongoose from 'mongoose'
import authRoutes from "./routes/AuthRoutes.js" //all these imported stuff will be applied to the other server files
import contactsRoutes from "./routes/ContactRoutes.js"
import setupSocket from "./socket.js"
import messagesRotues from "./routes/MessagesRoutes.js"
import channelRoutes from "./routes/ChannelRoutes.js"

dotenv.config();

const app = express();
const port = process.env.PORT || 3001;
const databaseURL = process.env.DATABASE_URL
// telling server which requests to allow, first line only allow requests from ur frontend url, 
// what https requests are allowed, 
// credentials is u allowing cookies to be sent with requests, needed because of cookie parser
app.use(cors({
    origin:[process.env.ORIGIN],
    methods:["GET", "POST", "PUT", "PATCH", "DELETE"],
    credentials: true,
}))

app.use('/uploads/profile', express.static('uploads/profile')) //this is necessary because it makes ur uploads folder publicly accessible via url. 
app.use('/uploads/files', express.static('uploads/files'))
//uploads/profiles is what users use and express.static is the actual folder on ur server //called static because the profile images data dont really change it just stays there
// getting cookies from the frontend
app.use(cookieParser());
app.use(express.json()); 
//tells your server to read and understand JSON data sent from the frontend.
//because data from front end like react are usually json files.

// /api is used to separate backend api routes from other urls, so /api means its backend and serves the backend
// /auth is to say when u are at /auth u wanna use authRoutes
app.use('/api/auth', authRoutes); //use literally means when /api/auth is requested u wanna send the people to authRoutes
app.use('/api/contacts', contactsRoutes) //when front end calls api contacts u route them to contacts routes
app.use('/api/messages', messagesRotues) //when frontend ask for messages from db u link them to messages routes
app.use('/api/channel', channelRoutes)
const server = app.listen(port, () => {
    console.log(`Server is running at http://localhost${port}`)
})

setupSocket(server) //set up the socket for this server which is listening at port ??

mongoose
    .connect(databaseURL)
    .then(() => console.log('DB Connection Successful.'))
    .catch((err) => console.log("DATABASE ERROR: ", err.message));