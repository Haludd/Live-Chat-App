import React, { useEffect } from 'react'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import { FaPlus } from 'react-icons/fa'
import { useState } from 'react'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"

import { Input } from '@/components/ui/input'
import animationData from "@/assets/lottie-json.json" 
import apiClient from '@/lib/api-client'
import { CREATE_CHANNEL_ROUTES, GET_ALL_CONTACT_ROUTE, SEARCH_CONTACTS_ROUTES } from '@/utils/constants'
import { HOST } from '@/utils/constants'
import { useAppStore } from '@/store'
import { Button } from '@/components/ui/button'
import MultipleSelector from '@/components/ui/multiselect'
const CreateChannel = () => {
  
    const [newChannelModel, setNewChannelModel] = useState(false);
    const { setSelectedChatType, setSelectedChatData, addChannel } = useAppStore()
    const [allContacts, setAllContacts] = useState([])
    const [selectedContacts, setSelectedContacts] = useState([])
    const [channelName, setChannelName] = useState("")

    useEffect(() => {
        const getData = async() =>{
            const response = await apiClient.get(GET_ALL_CONTACT_ROUTE, {withCredentials:true});
            setAllContacts(response.data.contacts);
        }
        getData();
    },[])
    
    const createChannel = async()=>{
        try{
            if(channelName.length >= 0 && selectedContacts.length > 0){
                const response = await apiClient.post(CREATE_CHANNEL_ROUTES, {name:channelName, members:selectedContacts.map((contact)=> contact.value)},{withCredentials: true})
                if(response.status === 201){
                    setChannelName("");
                    setSelectedContacts([]);
                    setNewChannelModel(false);
                    addChannel(response.data.channel);
                }
            }
            
        }catch(error){
            console.log({error})
        }
    }

  return (
    <div>
      <TooltipProvider>
            <Tooltip>
                <TooltipTrigger>
                    <FaPlus 
                    className='text-neutral-400 font-light text-opacity-90 text-start hover:text-neutral-100 cursor-pointer transition-all duration-300'
                    onClick={() => setNewChannelModel(true)}
                    />
                </TooltipTrigger >
                <TooltipContent className="border-none  text-white" >
                 Create New Channel
                </TooltipContent>
            </Tooltip>
        </TooltipProvider>
        <Dialog open={newChannelModel} onOpenChange={setNewChannelModel}>
            <DialogContent className="bg-[#181920] border-none text-white w-[400px] h-[400px] flex flex-col ">
                <DialogHeader className='items-center'>
                <DialogTitle>Please fill up the details for the new channel.</DialogTitle>
                </DialogHeader>
                <div className='flex flex-col gap-3 w-full'>
                <div className='px-1'>
                    <Input placeholder="Channel Name" className='rounded-lg p-6 bg-[#2c2e3b] border-none text-md'
                    onChange = {e=>setChannelName(e.target.value)}
                    />
                </div>
                <div>
                    <MultipleSelector 
                    className = "rounded-lg bg-[#31313d] border-none py-2 text-white w-full px-3 text-md"
                    defaultOptions = {allContacts}
                    placeholder = 'Search Contacts'
                    value = {selectedContacts}
                    onChange = {setSelectedContacts}
                    emptyIndicator={
                        <p className=' text-center text-lg leading-10 text-gray-600 bg-white'>No Results Found</p>
                    }
                    />
                </div>
                </div>
                <div>
            
                    <Button className='w-full bg-purple-700 hover:bg-purple-900 transition-all duration-300 '
                    onClick={createChannel}>Create Channel
                    </Button>
    
                </div>
            </DialogContent>
        </Dialog>
    </div>
  )
}

export default CreateChannel
