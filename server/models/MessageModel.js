import mongoose from "mongoose";

const messageSchema = new mongoose.Schema({
    sender:{
        type: mongoose.Schema.Types.ObjectId,
        ref:'Users', //Tell mongoose to look in Users Database or collection
        required: true,
    }, //store sender data
    //use Schema.Types.ObjectId because u wann acompress that whole UserData into Id
    recipient:{
        type: mongoose.Schema.Types.ObjectId,
        ref:'Users',
        required: false,
    }, //store recipient data //group chats have multiple members lol so its not necessary
    messageType:{
        type:String,
        enum:['text', 'file'],
        required: true,
    },
    content:{
        type:String,
        required: function() {
            return this.messageType === 'text';
        }
    },
    fileURL:{
        type:String,
        required: function() {
            return this.messageType === 'file';
        } 
    },
    timestamp:{
        type:Date,
        default: Date.now,
    }
});

const Message = mongoose.model("Messages", messageSchema)

export default Message;