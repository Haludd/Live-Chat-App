import React, { useEffect, useState } from 'react'
import { Button } from "@/components/ui/button"
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Auth from '@/pages/auth';
import Chat from '@/pages/chat';
import Profile from '@/pages/profile';
import { useAppStore } from './store';
import apiClient from './lib/api-client';
import  { GET_USER_INFO } from '@/utils/constants'
// check if user info is valid or there if not then u go to auth
const PrivateRoute = ({ children }) =>{
  const {userInfo} = useAppStore();
  const isAuthenticated = !!userInfo;
  return isAuthenticated ? children : <Navigate to = "/auth" />
};

const AuthRoute = ({ children }) =>{
  const {userInfo} = useAppStore();
  const isAuthenticated = !!userInfo; //saying if userInfo is not or null, so if it is 
  return isAuthenticated ? <Navigate to = "/chat" /> : children
};

const App = () => {

  const { userInfo, setUserInfo } = useAppStore();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const getUserData = async () => {
      try{
        // this apiclient.get is literally api telling backend to get the data //can be found in AuthController
        const response = await apiClient.get(GET_USER_INFO, {
          withCredentials: true,
        });
        if(response.status === 200 && response.data.id){
          setUserInfo(response.data); //what ur doing right now is literally putting userInfo into something
        }else{
          setUserInfo(undefined);
        } 
        console.log({response})

      }catch(error){
        setUserInfo(undefined);
      }finally{
        setLoading(false);
      }
    }

    if(!userInfo){
      getUserData()
    }else{
      setLoading(false);
    }

  },[userInfo, setUserInfo])

  if(loading){
    return <div>Loading....</div>
  }

  return (
    <BrowserRouter>
      <Routes> 
        {/* wrapping stuff inside Auth and Private Route , Authroute says if u logged in then u should go to children*/}
        {/* writing this is like AuthRoute is the function and the children is the Auth path*/}
        <Route path = "/auth" element = {<AuthRoute>
          <Auth />
        </AuthRoute> } />
        <Route path = "/chat" element = {<PrivateRoute>
          <Chat />
        </PrivateRoute>} />
        <Route path = "/profile" element = {<PrivateRoute>
          <Profile />
        </PrivateRoute>} />
        <Route path = "*" element = {<Navigate to= '/auth' />} />
      </Routes>
    </BrowserRouter>
  );
};

export default App
