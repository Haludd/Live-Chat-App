import { useAppStore } from '@/store';
import { HOST } from '@/utils/constants';
import {createContext, useContext, useEffect, useState } from 'react'
import { io } from 'socket.io-client'
export const SocketContext = createContext(null)
//when createContext, react will create useSocket.provider which puts value into context
//when peopl use the client side, they will create their own context of the socket which can be used when ran with useSocket so const socket = useSocket();

//flow is when user logins, then userInfo fires the use Effect then io connects to the host create socket, socket stored in useRef and SocketContext,Provider provides this socket with whole app. Any component can grib it with use socket
export const SocketProvider = ({children}) => {
     //store the socket quietly dont usesstate because u will tell react to rerender if u usestate because after every usestate useeffect runs
    const { userInfo } = useAppStore()
    const { selectedChatData, selectedChatType, addMessage, selectedChatMessages, addChannelInChannelList, addContactsInDMContacts } = useAppStore()
    const [socket, setSocket] = useState(null)

    useEffect(() => {
        
        if(userInfo){
            const newsocket = io(HOST,{
                withCredentials:true,
                query: {userId:userInfo.id}
            }); //socket is created here 
        
        newsocket.on('connect', () => {
            console.log('Connected to socket server')
        })

        setSocket(newsocket)

        return () => {
            newsocket.disconnect();
        } //if userInfo changes again becoimes null then u cleanup //return in use effect is different it only runs when ur dependencies change again
        }
    }, [userInfo])


    useEffect(() => {
        if(socket){
            const handleReceiveMessage = (message) => {
                console.log("fired!", selectedChatType, selectedChatData)
                if(selectedChatType !== undefined && (
                    selectedChatData._id === message.sender._id|| 
                    selectedChatData._id === message.recipient._id
                )){
                    addMessage(message);
                }
                addContactsInDMContacts(message);
            }
            const handleChannelReceiveMessage = (message) => {
                if(selectedChatType !== undefined && (
                    selectedChatData._id === message.channelId
                )){
                    addMessage(message);
                }
                addChannelInChannelList(message);
            }
            socket.on("receiveMessage", handleReceiveMessage)
            socket.on('receive-channel-message', handleChannelReceiveMessage)
            return () => socket.off("receiveMessage", handleReceiveMessage)
        }
    }, [socket, selectedChatData, selectedChatType, addMessage])


    return (
        //must pass value or else socketcontextgprovider is null
        <SocketContext.Provider value = {socket}> 
            {children}
        </SocketContext.Provider>
    )
}

//this socketprovider's children (children is literally like the whole DOM of <App />) when u wrap socketprovided over that DOM, u will allow the client with the socket to access it

//socket provider is just a middle man and its job is to create the socket and let the socketcontext have the value of socket.current