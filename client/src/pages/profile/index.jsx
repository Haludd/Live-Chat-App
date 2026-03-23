import { useAppStore } from "@/store"
import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { IoArrowBack } from "react-icons/io5"
import { Avatar, AvatarImage } from "@/components/ui/avatar";
import { colors, getColor } from "@/lib/utils";
import { FaPlus, FaTrash } from "react-icons/fa"
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { ADD_PROFILE_IMAGE_ROUTE, UPDATE_PROFILE_ROUTE, HOST, REMOVE_PROFILE_IMAGE_ROUTE } from "@/utils/constants";
import  apiClient  from '@/lib/api-client'
const Profile = () => {
    const navigate = useNavigate()
    const {userInfo, setUserInfo} = useAppStore()
    const [firstName, setFirstName] = useState("");
    const [lastName, setLastName] = useState("");
    const [image, setImage] = useState(null);
    const [hovered, setHovered] = useState(false);
    const [selectedColor, setSelectedColor] = useState(0);
    const fileInputRef = useRef(null); //useRef is used to replace the ulgy input button and allow u to change to other icons
    //fileInputRef is a variable that holds a reference to HTML element //useRef(null) refers to HTML element, when u write ref = {fileInputRef} inside the input tag, ur saying that store this input inside fileInputRef
    //after storing fileInputRef.current will be equal to the input tag when u do .click() it means ur simulating a mouse click on that element
    useEffect(() => {
      if(userInfo.profileSetup){
        setFirstName(userInfo.firstName)
        setLastName(userInfo.lastName)
        setSelectedColor(userInfo.color)
      }
      if(userInfo.image){
        setImage(`${HOST}/${userInfo.image}`) //host is the serverlink then userInfo image gives the url of the path to the image
      } //the ability of frontend to get the image from files in the server is because express.static has allowed it
    }, [userInfo])

    const validateProfile = () => {
      if(!firstName){
        toast.error("First Name is required.")
        return false;
      }
      if(!lastName){
        toast.error("Last Name is required.")
        return false;
      }
      return true;
    };

    const saveChanges = async () => {
      if(validateProfile()){
        try{
          const response = await apiClient.post(UPDATE_PROFILE_ROUTE, {firstName, lastName, color : selectedColor}, {withCredentials: true});
          if(response.status === 200 && response.data){
            setUserInfo({...response.data }) //this is for u to save user info into zustand // ... is to create a copy then send it inside rather than using the same thing 
            toast.success("Profile updated successfully")
            navigate('/chat');
          }
        }catch(error){
          console.log(error)
        }
      }
    };
    
    const handleNavigate = () => {
      if(userInfo.profileSetup){
        navigate('/chat');
      }else{
        toast.error("Please setup profile.")
      }
    }

    const handleFileInputClick = () => {
      fileInputRef.current.click(); //simulate a click on the current reference input tag
    }
    // u need event because it is triggered by onChange which has an event. //event is essentially the image lol
    const handleImageChange = async (event) => {
      const file = event.target.files[0];
      if(file){
        const formData = new FormData(); //form data is a list of key value pair to send data to the backend, its not a json file becasue formdata can send in binary stuff
        formData.append("profile-image", file);
        const response = await apiClient.post(ADD_PROFILE_IMAGE_ROUTE, formData, {withCredentials:true}) //known as response because backend will send in status msg
        if(response.status === 200 && response.data.image){
          setUserInfo({...userInfo, image: response.data.image}) //...here unpacks the kkey-value pair our of the objects//without ... ur creating a new object ...just copies a new useinfo object and adds whatever u wanna add
          toast.success("Image updated successfully.");
        }
      }
    }

    const handleDeleteImage = async () => {
      try{
        const response = await apiClient.delete(REMOVE_PROFILE_IMAGE_ROUTE, {withCredentials:true})
        if(response.status === 200 ){
          setUserInfo({...userInfo, image:null});
          toast.success("Image removed Successfully.");
          setImage(null);
        }
      }catch(error){
        console.log(error)
      }
    }
    return(
    <div className="bg-[#1b1c24] h-[100vh] flex items-center justify-center flex-col gap-10">
      <div className="flex flex-col gap-10 w-[80vw] md:w-max">
        <div>
          <IoArrowBack onClick = {handleNavigate} className="text-4xl lg:text-6xl text-white text-white/90 cursor-pointer"/>
        </div>
        <div className="grid grid-cols-2 ">
          <div className="h-50 w-50 md:w-48 md:h-48 relative flex items-center justify-center rounded-full overflow-hidden" 
          onMouseEnter={() => setHovered(true)} 
          onMouseLeave={() => setHovered(false)}>
            <Avatar className="h-50 w-50 md:w-48 md:h-48 rounded-full overflow-hidden">
              {/* got image? if yes then render the image else firstname then u split into array of individual chars and take the first letter else the info */}
              {
                image ? <AvatarImage src={image} alt = "profile" className="object-cover h-full bg-black"/> :
                <div className={`uppercase h-50 w-50 md:w-48 md:h-48 text-5xl border-[1px] flex items-center justify-center rounded-full ${getColor(selectedColor)}`}>
                {firstName ? firstName.split("").shift() : userInfo.email.split("").shift()}
                </div>
              }
            </Avatar>
            {
              hovered && (
                <div className="absolute inset-0 flex items-center justify-center bg-black/50 ring-fuchsia-50 rounded-full cursor-pointer overflow-hidden"
                  onClick={image ? handleDeleteImage : handleFileInputClick}
                >
                  {
                    image ? <FaTrash className="text-white text-3xl cursor-pointer"/> : <FaPlus className="text-white text-3xl cursor-pointer "/>
                  }
                </div>
              )}
              {/* When change means upload u wanna pass the event to handleImageChange */}
              <input type="file" ref = {fileInputRef} className="hidden" onChange={handleImageChange} name = 'profile-image' accept='.png, .jpeg, .jpg, .svg, .webp'/> 
          </div>
          <div className="flex min-w-32 md:min-w-64 flex-col gap-5 text-white items-center justify-center">
            <div className="w-full">
              <Input placeholder = 'Email' 
              type = "email" 
              disabled  
              value = {userInfo.email} 
              className="rounded-lg p-6 bg-[#2c2e3b] border-none"/>
            </div>
            <div className="w-full">
              <Input placeholder = 'First Name' 
              type = "text" 
              value = {firstName} 
              // e is the event which is an object la, e.target is the element, .value gives u the value
              onChange = {e => setFirstName(e.target.value)} 
              className="rounded-lg p-6 bg-[#2c2e3b] border-none"/>
            </div>
            <div className="w-full">
              <Input placeholder = 'Last Name' 
              type = "text"  
              onChange = {e => setLastName(e.target.value)} 
              value = {lastName} 
              className="rounded-lg p-6 bg-[#2c2e3b] border-none"/>
            </div>
            <div className="w-full flex gap-5">
              {colors.map((color, index) => (
                <div className={`${color} h-8 w-8 rounded-full cursor-pointer transition-all duration-300
                ${selectedColor === index ? "outline outline-white/50 outline-2" : ''}
                `} 
                key={index}
                onClick={() => setSelectedColor(index)}>
                  
                </div>)
                 )}
            </div>
          </div>
        </div>
        <div className="w-full">
          <Button className="h-16 w-full bg-purple-700 hover:bg-purple-900 transition-all duration-300"
            onClick={saveChanges}
          >Save Changes</Button>
        </div>
      </div>
    </div>
    )

};

export default Profile
