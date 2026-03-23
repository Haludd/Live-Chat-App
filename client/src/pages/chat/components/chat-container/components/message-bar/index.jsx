import { useEffect, useState } from "react"
import { GrAttachment } from 'react-icons/gr'
import { IoSend } from "react-icons/io5"
import { RiEmojiStickerLine } from "react-icons/ri"
import { useRef } from "react"
import EmojiPicker from "emoji-picker-react"
import { useAppStore } from "@/store"
import { useSocket } from "@/context/useSocket"
import apiClient from "@/lib/api-client"
import { UPLOAD_FILE_ROUTE } from "@/utils/constants"

const MessageBar = () => {
    const emojiRef = useRef(); //this is for u to put inside one of the html elements to reference to that block of code aka DOM which is Document Object Model like the tree for documents in files
    const fileInputRef = useRef();
    const socket = useSocket()
    const { selectedChatType, selectedChatData, userInfo, setIsUploading, setIsDownloading, setFileDownloadProgress, setFileUploadProgress } = useAppStore()
    
    useEffect(()=>{
        function handleClickOutside(event){
            //emojiRef.current.contains(event.target) is literally asking the div "do you contain the thing that was just clicked? and is the click outside of the div"
            //emoji ref current is literally does this reference exist
            if(emojiRef.current && !emojiRef.current.contains(event.target)){
                setEmojiPickerOpen(false);
            }
        }
        document.addEventListener('mousedown', handleClickOutside) //start listening to the whole page, when u press mouse1 down then u will handleClickOutside and set the emoji picker to false
        return () =>{
            document.removeEventListener('mousedown', handleClickOutside) //this is for cleanup purposes
        }
    }, [emojiRef])

    const [message, setMessage] = useState('')
    const [emojiPickerOpen, setEmojiPickerOpen] = useState(false)
    const handleAddEmoji = (emoji) => {
        setMessage((msg)=>msg + emoji.emoji)
    }

    const handleSendMessage = async () => {
        if(!message.trim()) return
        if(selectedChatType === 'contact'){
            socket.emit('sendMessage',{
                sender: userInfo.id,
                content: message,
                recipient: selectedChatData._id,
                messageType:'text',
                fileURL:undefined,
            })
            setMessage("")
        }else if(selectedChatType === 'channel'){
            socket.emit('send-channel-message', {
                sender: userInfo.id,
                content: message,
                messageType:'text',
                fileURL:undefined,
                channelId:selectedChatData._id,
            })
            setMessage("")
        }
        
    }

    const handleAttachmentClick = () => {
        if(fileInputRef.current){
            fileInputRef.current.click(); //telling to click 
        }
    }

    const handleAttachmentChange = async (event) => {
        try{
            const file = event.target.files[0];
            if(file){
                const formData = new FormData(); //formdata packages file properly to be sent through https
                formData.append('file', file); //before sending the file u wanna show the uploading page
                console.log(file);
                setIsUploading(true);
                setFileUploadProgress(0);
                const response = await apiClient.post(UPLOAD_FILE_ROUTE, formData, {withCredentials:true, onUploadProgress:data => setFileUploadProgress(Math.round((100*data.loaded/data.total)))})
                //data.loaded is how many bytes downloaded, datatotal is total bytes with this u can find the percentage 
                if(response.status === 200 && response.data){
                    setIsUploading(false);
                    if(selectedChatType === 'contact'){
                        console.log(response.data.filePath);
                        socket.emit('sendMessage',{
                            sender: userInfo.id,
                            content: undefined,
                            recipient: selectedChatData._id,
                            messageType:'file',
                            fileURL:response.data.filePath,
                        })}
                         //emit means ur firing a send message event which the server side if its socket.on('sendmessage') its gonna get this thing
                         else if(selectedChatType === 'channel'){
                            socket.emit('send-channel-message', {
                                sender: userInfo.id,
                                content: undefined,
                                messageType:'file',
                                fileURL:response.data.filePath,
                                channelId:selectedChatData._id,
                            })
                        }
                }
            }
        }catch(error){
            setIsUploading(false);
            console.log({error})
        }
    }
  return (
    <div className="h-[10vh] bg-[#1c1d25] flex justify-center items-center px-8 mb-6 gap-6">
      <div className="flex-1 flex bg-[#2a2b33] rounded-md items-center gap-5 pr-5">
        <input type = 'text' className="flex-1 p-5 bg-transparent rounded-md focus:border-none focus:outline-none" 
        placeholder="Enter Message"
        value = {message}
        onChange={e=>setMessage(e.target.value)}
        onKeyDown={(e) => {
            if(e.key === 'Enter') handleSendMessage()
        }}
        />
        <button className='text-neutral-500 focus:border-none focus:outline-none focus:text-white duration-300 transition-all'
        >
            <GrAttachment onClick = {handleAttachmentClick} className="text-2xl"/>
        </button>
        <input type='file' className="hidden" ref = {fileInputRef} onChange={handleAttachmentChange}/>
        <div className="relative" ref = {emojiRef}>
            <button className='text-neutral-500 focus:border-none focus:outline-none focus:text-white duration-300 transition-all flex items-center'
            onClick={() => setEmojiPickerOpen(true)}>
            <RiEmojiStickerLine className="text-2xl"/>
        </button>
        <div className="absolute bottom-16 right-0">
            <EmojiPicker theme='dark' open={emojiPickerOpen} onEmojiClick={handleAddEmoji} autoFocusSearch={false}/>
        </div>
        </div>
      </div>
        <button className='bg-[#8417ff] rounded-md flex items-center justify-center p-5 hover:bg-[#741bda] focus:bg-[#741bda] focus:border-none focus:outline-none focus:text-white duration-300 transition-all'
        onClick={handleSendMessage}>
            <IoSend className="text-2xl"/>
        </button>
    </div>
  )
}

export default MessageBar
