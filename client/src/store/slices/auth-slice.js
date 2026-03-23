// in the index js set function is passed in with ...a (a list of methods) which is used to set the user Info
export const createAuthSlice = (set) => (
    {
        //setUserInfo is function,m userinfo is parameter passed in and u wanna set the userinfo 
        userInfo:undefined,
        setUserInfo:(userInfo) => set({userInfo})
    }
)