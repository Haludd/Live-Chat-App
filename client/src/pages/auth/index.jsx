import Background from "@/assets/login2.png";
import Victory from '@/assets/victory.svg';
import { Tabs, TabsList,TabsContent, TabsTrigger } from "@/components/ui/tabs";
import { useState } from "react";
import { Input } from '@/components/ui/input'
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import apiClient from "@/lib/api-client.js"
import { SIGNUP_ROUTE, LOGIN_ROUTE } from "@/utils/constants"
import { useNavigate } from "react-router-dom";
import { useAppStore } from "@/store";

const Auth = () => {
    const navigate = useNavigate()
    const { setUserInfo } = useAppStore()
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");

    const validateLogin = () => {
        if(!email.length){
            toast.error("Email is required.")
            return false;
        }
        if(!password.length){
            toast.error("Password is required.");
            return false;
        }
        return true;
    };

    const validateSignup = () => {
        if(!email.length){
            toast.error("Email is required.")
            return false;
        }
        if(!password.length){
            toast.error("Password is required.");
            return false;
        }
        if(password != confirmPassword){
            toast.error("Password and confirm Password should be same!");
            return false;
        }
        return true;
    };
    const handleLogin = async () => {
        try{
        if(validateLogin()){
            const response = await apiClient.post(LOGIN_ROUTE, {email, password}, {withCredentials:true});
            console.log({response});

            if(response.data.user.id){
                setUserInfo(response.data.user)
                if(response.data.user.profileSetup) navigate('/chat')
                    else navigate('/profile');
            }
        }
        }catch(error){
            console.log(error)
        }
    }

    const handleSignup = async () => {
        if(validateSignup()) { 
            const response = await apiClient.post(SIGNUP_ROUTE, {email, password}, {withCredentials: true}) //Tells axios to inclue cookies in cross origin requests
            console.log(response);
            if(response.status === 201){ //did server create new user
                setUserInfo(response.data.user)
                navigate("/profile")
            }
        }
    }
  return (
    <div className="h-screen w-screen flex items-center justify-center">
        <div className="h-[85vh] max-h-[95vh] overflow-y-auto bg-white border-2 border-white text-opacity-90 shadow-2xl w-[80vw] md:w-[90vw] lg:w-[70vw] xl:w[60vw] rounded-3xl grid xl:grid-cols-2">
            <div className="flex flex-col gap-10 items-center justify-center">
                <div className="flex items-center justify-center flex-col">
                    <div className="flex items-center justify-center">
                        <h1 className="text-5xl font-bold md:text-6xl">Welcome</h1>
                        <img src={Victory} alt = 'Victory Emoji' className="h-[100px]"/>
                    </div>
                    <p className="font-medium text-center">Fill in your details to get started with the chat app!
                    </p>
                </div>
                <div className="flex items-center justify-center w-full">
                    <Tabs className = "w-3/4 flex flex-col items-stretch" defaultValue = 'login'>
                        <TabsList className="bg-transparent rounded-none w-full">
                            <TabsTrigger value = 'login'
                            className="data-[state=active]:bg-transparent text-black text-opacity-90 border-b-2 rounded-none w-full data-[state=active]:text-black data-[state=active]:font-bold data-[state=active]:border-b-purple-500 p-3 transition-all duration-300 "
                            >Login</TabsTrigger>
                            <TabsTrigger value ='signup'
                            className="data-[state=active]:bg-transparent text-black text-opacity-90 border-b-2 rounded-none w-full data-[state=active]:text-black data-[state=active]:font-bold data-[state=active]:border-b-purple-500 p-3 transition-all duration-300"
                            >Signup</TabsTrigger>
                        </TabsList>
                        <TabsContent className='flex flex-col gap-5 mt-5' value = 'login'>
{/* onchange means when there is an event going on u wanna setEmail to the event.target which is what is being typed and u add.value so u actually pass in the val */}
    <Input placeholder='Email' type='email' className = 'rounded-full p-6 w-full' value = {email} onChange = {e=>setEmail(e.target.value)} />
    <Input placeholder='Password' type='password' className = 'rounded-full p-6 w-full' value = {password} onChange = {e=>setPassword(e.target.value)} />
    <Button className="rounded-full p-6" onClick={handleLogin}>Login</Button>
                        </TabsContent>

                        <TabsContent className='flex flex-col gap-5 mt-5' value = 'signup'>
                        <Input placeholder='Email' type='email' className = 'rounded-full p-6 w-full' value = {email} onChange = {e=>setEmail(e.target.value)} />
                        <Input placeholder='Password' type='password' className = 'rounded-full p-6 w-full' value = {password} onChange = {e=>setPassword(e.target.value)} />
                        <Input placeholder='Confirm Password' type='password' className = 'rounded-full p-6 w-full' value = {confirmPassword} onChange = {e=>setConfirmPassword(e.target.value)} />
                        <Button className="rounded-full p-6" onClick={handleSignup}>Signup</Button>
                        </TabsContent>
                    </Tabs> 
                    {/* Tabs is a component from shadcn */}
                </div>
            </div>
            <div className="hidden xl:flex justify-center items-center">
                <img src = {Background} alt = 'background login' className="h-[600px]"/>
            </div>
        </div>
    </div>
  );
};

export default Auth
