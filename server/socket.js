import { Server as SocketIoServer } from 'socket.io'
import Message from './models/MessageModel.js';
import Channel from './models/ChannelModel.js';
import User from './models/UserModel.js'
const setupSocket = (server) => {
    const io = new SocketIoServer(server,{
        cors:{
            origin:process.env.ORIGIN,
            methods: ['GET', "POST"],
            credentials: true,
        }
    })

    const userSocketMap = new Map(); //map userid to socketid

    const disconnect = (socket) => {
        console.log(`Client Disconnected: ${socket.id}`)
        for(const [userId, socketId] of userSocketMap.entries()){
            if(socketId === socket.id){
                userSocketMap.delete(userId);
                break;
            }
        }
    }

    const sendMessage = async (message) => {
        const senderSocketId = userSocketMap.get(message.sender);
        const recipientSocketId = userSocketMap.get(message.recipient);
        //console.log("message received:", message)
        //sent from the frontend

        const createdMessage = await Message.create(message); //create is create and return 

        const messageData = await Message.findById(createdMessage._id).populate('sender','id email firstName lastName image color').populate('recipient','id email firstName lastName image color') // need to populate becasue sender and recipient are stored as id and info of sender has to be taken out

        //if recipient is online
        if(recipientSocketId){
            io.to(recipientSocketId).emit("receiveMessage", messageData); //this emits receiveMessage to the client side which in the socket context it will say socket.current.on(receiveMessage, 'run this')
        }
        if(senderSocketId){
            io.to(senderSocketId).emit("receiveMessage", messageData);
        }
    };

    const sendChannelMessage = async (message) => {
        const {channelId, sender, content, messageType, fileURL} = message //destructure message object
        const createdMessage = await Message.create({sender, recipient:null, content, messageType, timestamp: new Date(), fileURL}) //creates and saves a new message
        const messageData = await Message.findById(createdMessage._id).populate('sender', 'id email firstName lastName image color').exec() //fetches the same message but now populate sender with id email .... instead of just storing the id

        //before populate sender: Just the id because of mongodbtypeobjectid
        //after populate sender : id, email ....

        await Channel.findByIdAndUpdate(channelId, {
            $push: {messages: createdMessage._id}
        }); //finds the channel by its Id and pushed new message into its message container

        const channel = await Channel.findById(channelId).populate('members'); //fetches the channel again and populating it with members 

        const finalData = {...messageData._doc, channelId:channel._id } //builds the final obvject to send to front end, basically ... tells js to copy the messageData.doc what is _doc _doc is the documented data inside ur mongoose object if u dont do that u will end up putting in saved methods inside the mongoose data like (save, populate, exec) then at the same time add the channelId

        if(channel && channel.members){
            channel.members.forEach((member)=>{
                const memberSocketId = userSocketMap.get(member._id.toString());
                if(memberSocketId){//if the guy is online then we send through the socket
                    io.to(memberSocketId).emit('receive-channel-message', finalData)
                }
            }) 
            const adminSocketId = userSocketMap.get(channel.admin._id.toString());
                if(adminSocketId){//if the guy is online then we send through the socket
                    io.to(adminSocketId).emit('receive-channel-message', finalData) //in server u need to send individuals members socket by knowing their socket id, for client dont need because they are connecting to only a singular socket
            }
        }
    }

    //io is entire socket, on mean listen to connections, then socket is the socket being passed by the client
	//query is data send by the socket from client side
    io.on('connection',(socket) =>{
        const userId = socket.handshake.query.userId;

        if(userId){
            userSocketMap.set(userId, socket.id);
            console.log(`User Connect: ${userId} with socket ID: ${socket.id}`)
        }else{
            console.log('User ID not provided during connection.')
        }

        socket.on("sendMessage",sendMessage)
        socket.on('send-channel-message', sendChannelMessage);
        socket.on('disconnect', () => disconnect(socket))
    })
};


export default setupSocket