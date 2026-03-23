import React from 'react'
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
import {
  ScrollArea,
  ScrollBar,
} from "@/components/ui/scroll-area"
import { Input } from '@/components/ui/input'
import Lottie from "react-lottie-player"
import animationData from "@/assets/lottie-json.json" 
import apiClient from '@/lib/api-client'
import { SEARCH_CONTACTS_ROUTES } from '@/utils/constants'
import { Avatar, AvatarImage } from "@/components/ui/avatar"
import { getColor } from '@/lib/utils'
import { HOST } from '@/utils/constants'
import { useAppStore } from '@/store'
const NewDm = () => {
    const [openNewContactModel, setOpenNewContactModel] = useState(false);
    const [searchedContacts, setSearchContacts] = useState([]);
    const { setSelectedChatType, setSelectedChatData } = useAppStore()
    const searchContacts = async (searchTerm) => {
        try{
            if(searchTerm.length > 0){
                const response = await apiClient.post(SEARCH_CONTACTS_ROUTES, {searchTerm}, {withCredentials:true});
                if(response.status === 200 && response.data.contacts){
                    setSearchContacts(response.data.contacts)
                } else {
                    setSearchContacts([])
                }
            }
        }catch(error){
            console.log({error})
        }
    }

    const selectNewContact = (contact) => {
        setOpenNewContactModel(false);
        setSelectedChatType('contact');
        setSelectedChatData(contact)
        setSearchContacts([]);
    }
  return (
    <div>
      <TooltipProvider>
            <Tooltip>
                <TooltipTrigger>
                    <FaPlus 
                    className='text-neutral-400 font-light text-opacity-90 text-start hover:text-neutral-100 cursor-pointer transition-all duration-300'
                    onClick={() => setOpenNewContactModel(true)}
                    />
                </TooltipTrigger >
                <TooltipContent className="border-none  text-white" >
                 Select New Contact
                </TooltipContent>
            </Tooltip>
        </TooltipProvider>
        <Dialog open={openNewContactModel} onOpenChange={setOpenNewContactModel}>
            <DialogContent className="bg-[#181920] border-none text-white w-[400px] h-[400px] flex flex-col ">
                <DialogHeader className='items-center'>
                <DialogTitle>Please select a contact</DialogTitle>
                </DialogHeader>
                <div>
                    <Input placeholder="Search Contacts" className='rounded-lg p-6 bg-[#2c2e3b] border-none'
                    onChange = {e=>searchContacts(e.target.value)}
                    />
                </div>
                <ScrollArea className="h-[250px]">
                    <div className='flex flex-col gap-5'>
                        {
                            searchedContacts.map((contact) => (
                                <div key = {contact._id} className='flex gap-3 items-center cursor-pointer' onClick={() => selectNewContact(contact)}>
                                    <div className="w-12 h-12 relative">
                                        <Avatar className="h-12 w-12 rounded-full overflow-hidden">
                                            {/* got image? if yes then render the image else firstname then u split into array of individual chars and take the first letter else the info */}
                                            {
                                                contact.image ? <AvatarImage src={`${HOST}/${contact.image}`} alt = "profile" className="object-cover h-full bg-black"/> :
                                                <div className={`uppercase h-12 w-12 text-lg border-[1px] flex items-center justify-center rounded-full ${getColor(contact.color)}`}>
                                                {contact.firstName ? contact.firstName.split("").shift() : contact.email.split("").shift()}
                                                </div>
                                            }
                                            </Avatar>
                                        </div>
                                        <div className='flex flex-col'>
                                            <span>
                                            {
                                                contact.firstName && contact.lastName ? `${contact.firstName} ${contact.lastName}` : contact.email
                                            }
                                            </span>
                                            <span className='text-xs'>{ contact.email }</span>
                                        </div>
                                </div>
                            ))
                        }
                    </div>
                </ScrollArea>
                {
                    searchedContacts.length <= 0 && <div>
                        <div className="flex-1 md:flex flex-col justify-center items-center duration-1000 transition-all mt-4"> 
                            <Lottie 
                            animationData={animationData} 
                            loop={true} 
                            play
                            style={{height: 175, width: 360}}/>
                            <div className="text-opacity-80 text-white flex flex-col gap-5 items-center mt-5 lg:text-2xl text-xl transition-all duration-300 text-center">
                                <h3 className="poppins-medium">
                                    <span className="text-purple-500"></span> Search New
                                    <span className="text-purple-500"> Contact</span><span className="text-purple-500">!</span>
                                </h3>
                            </div>
                            </div>
                    </div>
                }
            </DialogContent>
        </Dialog>
    </div>
  )
}

export default NewDm
