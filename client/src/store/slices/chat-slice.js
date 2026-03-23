export const createChatSlice = (set,get) => ({
    selectedChatType:undefined,
    selectedChatData:undefined,
    selectedChatMessages:[],
    directMessagesContacts:[],
    isUploading:false,
    isDownloading:false,
    fileUploadProgress: 0,
    fileDownloadProgress: 0,
    channels:[],
    setChannels:(channels)=>set({channels}),
    setIsUploading:(isUploading)=>set({isUploading}),
    setIsDownloading:(isDownloading)=>set({isDownloading}),
    setFileUploadProgress:(fileUploadProgress)=>set({fileUploadProgress}),
    setFileDownloadProgress:(fileDownloadProgress)=>set({fileDownloadProgress}),
    setSelectedChatType:(selectedChatType) => set({selectedChatType}),
    setSelectedChatData:(selectedChatData) => set({selectedChatData}),
    setSelectedChatMessages:(selectedChatMessages) => set({selectedChatMessages}),
    setDirectMessagesContacts:(directMessagesContacts) => set({directMessagesContacts}),
    closeChat:() => set({selectedChatData: undefined, selectedChatType:undefined, selectedChatMessages:[]}), //set to defaults when it is closed
    addMessage:(message) => {
        const selectedChatMessages = get().selectedChatMessages;
        const selectedChatType = get().selectedChatType;
        set({
            selectedChatMessages:[
                ...selectedChatMessages,{
                    ...message,
                    recipient: selectedChatType === 'channel' ? message.recipient : message.recipient._id,
                    sender: selectedChatType === 'channel' ? message.sender : message.sender._id,
                } //pass in messagerecipient because u wanna show who sent it in the channel, message receipient id just shows the recipients id
            ]
        })
    },
    addChannel:(channel)=>{
        const channels = get().channels;
        set({channels:[channel, ...channels]})
    },
    addChannelInChannelList:(message)=>{
        const channels = get().channels; //get all channels from channels
        const data = channels.find((channel) => channel._id === message.channelId); //find which channel recently received data
        const index = channels.findIndex(
            (channel) => channel._id === message.channelId
        ) //find the position of the guy having the data
        if(index !== -1 && index !== undefined){
            channels.splice(index, 1); //splice means remove channel from currently where it is and unshift puts the data back at pos 0 //splice in an array removes from (index, how many)
            channels.unshift(data);
        }
    },
    addContactsInDMContacts: (message) => {
        const userId = get().userInfo.id; //gets ur user id from zustand
        const fromId =  //figures out the message guys id//if u are sender the other guy is recipient
            message.sender._id === userId
                ? message.recipient._id
                : message.sender._id;
        const fromData = 
            message.sender._id === userId ? message.recipient : message.sender; //gigure out the other guys data
        const dmContacts = get().directMessagesContacts; //get DM contactlist
        const data = dmContacts.find((contact) => contact._id === fromId);
        const index = dmContacts.findIndex((contact) => contact._id === fromId);
  
        if (index !== -1 && index !== undefined) { //rearrange
            dmContacts.splice(index, 1);
            dmContacts.unshift(data);
        } else {
            dmContacts.unshift(fromData);
        }
        set({ directMessagesContacts: dmContacts });
    },
})