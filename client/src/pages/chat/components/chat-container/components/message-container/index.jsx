import { useAppStore } from "@/store"
import { useEffect, useRef, useState } from "react";
import moment from "moment";
import apiClient from "@/lib/api-client";
import { GET_ALL_CHANNEL_MESSAGES_ROUTES, GET_ALL_MESSAGES_ROUTE, HOST } from "@/utils/constants";
import { MdFolderZip } from 'react-icons/md'
import { IoMdArrowRoundDown } from 'react-icons/io'
import { IoCloseSharp } from 'react-icons/io5'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { getColor } from "@/lib/utils";
const MessageContainer = () => {
  const scrollRef = useRef();
  const { selectedChatType, selectedChatData, userInfo, selectedChatMessages, setSelectedChatMessages, setIsDownloading, setFileDownloadProgress} = useAppStore()
  const [showImage, setShowImage] = useState(false)
  const [imageURL, setImageURL] = useState(null)
  useEffect(() => {
    const getMessages = async () => {
        try{
          const response = await apiClient.post(GET_ALL_MESSAGES_ROUTE, {id:selectedChatData._id}, {withCredentials:true}) //post because u are posting the selectedChatData_id in order to take the correct DMS
          if(response.data.messages){
          setSelectedChatMessages(response.data.messages)
        }

        }catch(error){
          console.log({error})
        }

    }

    const getChannelMessages = async() => {
      try{
        const response = await apiClient.get(`${GET_ALL_CHANNEL_MESSAGES_ROUTES}/${selectedChatData._id}`,  {withCredentials:true})
        console.log('response:', response.data)
          if(response.data.messages){
          setSelectedChatMessages(response.data.messages)
      }}
      catch(error){
        console.log({error})
      }
    }
  

    if(selectedChatData._id){
      if(selectedChatType === 'contact') getMessages();
      else if(selectedChatType === 'channel') getChannelMessages();
    }
  },[selectedChatData, selectedChatType, setSelectedChatMessages])


  useEffect(() => {
    if(scrollRef.current){ //does the div DOM exist if yes then scroll into it
      scrollRef.current.scrollIntoView({behaviour : 'smooth'})
    }
  }, [selectedChatMessages])


  const renderMessages = () => {
    let lastDate = null;
    return selectedChatMessages.map((message, index) => {
      const messageDate = moment(message.timestamp).format('YYYY-MM-DD');
      const showDate = messageDate !== lastDate;
      lastDate = messageDate;
      return(
        <div key = {index}>
          {showDate && (<div className="text-center text-gray-500 my-2">
            {moment(message.timestamp).format('LL')}
            </div>)}
          {
            selectedChatType === 'contact' && renderDMMessages(message)
          }
          {
            selectedChatType === 'channel' && renderChannelMessages(message)
          }
        </div>
      )
    });
  };

  const checkIfImage = (filePath) => {
    const imageRegex = /\.(jpg|jpeg|png|gif|bmp|tiff|tif|webp|svg|ico|heic|heif)$/i;
    return imageRegex.test(filePath);
  }; //check if its an image

  const downloadFile = async (url) => {
    setIsDownloading(true);
    setFileDownloadProgress(0);
    const response = await apiClient.get(`${HOST}/${url}`, {responseType:'blob', onDownloadProgress:(progressEvent) => {
      const {loaded, total} = progressEvent;
      const percentCompleted = Math.round((loaded * 100) /total);
      setFileDownloadProgress(percentCompleted);
    }}) //fetch the file as blob
    const urlBlob = window.URL.createObjectURL(new Blob([response.data])) //creating temporary url pointing to that blob in memory //converts blob into a url
    const link = document.createElement('a'); //create a fake invisible anchor tag with urlBlob inside href //u need this becvause this is the only way that a browser download stuff  browser only listens to <a href= '' download>
    link.href = urlBlob; 
    link.setAttribute('download', url.split('/').pop()); //set filename for download // <a download : 'name'>
    document.body.appendChild(link); //add to the page click it then remove it like actually add to the page
    link.click(); //click the link then remove it
    link.remove();
    window.URL.revokeObjectURL(urlBlob); //clean up temporary url 
    setIsDownloading(false);
  };//must do this because after onclick it takes a js function so <a> doesnt work inside on click 

  const renderDMMessages = (message) => ( //when showing divs u need to use this () bracaket

    <div className={`${message.sender === selectedChatData._id ? "text-left" : "text-right"}`}>
      {message.messageType === "text" && (
        <div className={`${message.sender !== selectedChatData._id ? "bg-[#8417ff]/5 text-[#8417ff]/90 border-[#8417ff]/50" : "bg-[#2a2b33]/5 text-white/80 border-[#ffffff]/20"} border inline-block p-4 rounded my-1 max-w-[50%] wrap-break-word`}>
          {message.content}
        </div>
        )}
        {
          message.messageType === 'file' && <div className={`${message.sender !== selectedChatData._id ? "bg-[#8417ff]/5 text-[#8417ff]/90 border-[#8417ff]/50" : "bg-[#2a2b33]/5 text-white/80 border-[#ffffff]/20"} border inline-block p-2 rounded my-1 max-w-[50%] wrap-break-word`}>
            {checkIfImage(message.fileURL) ? <div className="cursor-pointer" onClick={() => {setShowImage(true); setImageURL(message.fileURL)}}>
              <img src = {`${HOST}/${message.fileURL}`} height={400} width={400}/>
            </div> : <div className="flex items-center justify-center gap-4 overflow-hidden"><span className="text-white/80 text-3xl bg-black/20 rounded-full p-3 ">
            <MdFolderZip />
              </span>
              <span className="">
                {message.fileURL.split('/').pop()}
              </span>
              <span className="bg-black/20 p-3 text-2xl rounded-full hover:bg-black/50 cursor-pointer transition-all duration-300" onClick={() => downloadFile(message.fileURL)}>
                <IoMdArrowRoundDown />
              </span>
              </div>}

          </div>
        }
        <div className="text-xs text-grey-600 ">
          {moment(message.timestamp).format('LT')}
        </div>
    </div>
  )

  const renderChannelMessages = (message) => {
    return (
      <div className={`mt-5 ${message.sender._id !== userInfo.id ? 'text-left' : 'text-right'}`}>
        {message.messageType === "text" && (
        <div className={`${message.sender._id === userInfo.id ? "bg-[#8417ff]/5 text-[#8417ff]/90 border-[#8417ff]/50" : "bg-[#2a2b33]/5 text-white/80 border-[#ffffff]/20"} border inline-block p-4 rounded my-1 max-w-[50%] wrap-break-word `}>
          {message.content}
        </div>
        )}
        {
          message.messageType === 'file' && <div className={`${message.sender._id === userInfo.id ? "bg-[#8417ff]/5 text-[#8417ff]/90 border-[#8417ff]/50" : "bg-[#2a2b33]/5 text-white/80 border-[#ffffff]/20"} border inline-block p-2 rounded my-1 max-w-[50%] wrap-break-word`}>
            {checkIfImage(message.fileURL) ? <div className="cursor-pointer" onClick={() => {setShowImage(true); setImageURL(message.fileURL)}}>
              <img src = {`${HOST}/${message.fileURL}`} height={400} width={400}/>
            </div> : <div className="flex items-center justify-center gap-4 overflow-hidden"><span className="text-white/80 text-3xl bg-black/20 rounded-full p-3 ">
            <MdFolderZip />
              </span>
              <span className="">
                {message.fileURL.split('/').pop()}
              </span>
              <span className="bg-black/20 p-3 text-2xl rounded-full hover:bg-black/50 cursor-pointer transition-all duration-300" onClick={() => downloadFile(message.fileURL)}>
                <IoMdArrowRoundDown />
              </span>
              </div>}

          </div>
        }
        {
          message.sender._id !== userInfo.id ? (<div className="flex items-center justify-start gap-3">
            <Avatar className="h-8 w-8 rounded-full overflow-hidden">
                        {
                            message.sender.image && (<AvatarImage src={`${HOST}/${message.sender.image}`} alt = "profile" className="object-cover h-full bg-black"/>

                            )}

                            <AvatarFallback className={`uppercase h-8 w-8 text-lg border-[1px] flex items-center justify-center rounded-full ${getColor(message.sender.color)}`}>
                              {message.sender.firstName ? message.sender.firstName.split("").shift() : message.sender.email}
                            </AvatarFallback>   
                    </Avatar>
                    <span className="text-sm text-white/60">{`${message.sender.firstName} ${message.sender.lastName}`}</span>
                    <span className="text-sm text-white/60">{moment(message.timestamp).format('LT')}</span>
          </div>) : 
          (<div>
            <span className="text-sm text-white/60 mt-1">{moment(message.timestamp).format('LT')}</span>
          </div>)
        }

      </div>
    )
  }

  return (
    <div className="flex-1 overflow-y-auto scrollbar-hidden p-4 px-8 md:w-[65vw] lg:w-[70vw] xl:w-[80vw] sm:w-full">
      {renderMessages()}
      <div ref = {scrollRef} />
      {
        showImage && <div className="fixed z-[1000] top-0 left-0 h-[100vh] w-[100vw] flex items-center justify-center backdrop-blur-lg flex-col">
          <div>
            <img src = {`${HOST}/${imageURL}`} 
            className="h-[80vh] w-[80vw] bg-cover"
            />
          </div>
          <div className="flex gap-5 fixed top-0 mt-5 ">
            <button className="bg-black/20 p-3 text-2xl rounded-full hover:bg-black/50 cursor-pointer transition-all duration-300" onClick={() => downloadFile(imageURL)}>
                <IoMdArrowRoundDown />
            </button>
            <button className="bg-black/20 p-3 text-2xl rounded-full hover:bg-black/50 cursor-pointer transition-all duration-300" onClick={() => {setShowImage(false); setImageURL(null)}}>
                <IoCloseSharp />
            </button>
          </div>
        </div>
      }
    </div>
  )
}

export default MessageContainer
