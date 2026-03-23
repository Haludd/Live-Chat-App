//constants.js is for storing fixed values that you reuse everywhere:

export const HOST = import.meta.env.VITE_SERVER_URL; //we dont use process.env because this VITE project runs on browser not nodejs.
export const AUTH_ROUTES = 'api/auth';
export const SIGNUP_ROUTE = `${AUTH_ROUTES}/signup`;
export const LOGIN_ROUTE = `${AUTH_ROUTES}/login`;
export const GET_USER_INFO = `${AUTH_ROUTES}/user-info`;
export const UPDATE_PROFILE_ROUTE = `${AUTH_ROUTES}/update-profile`
export const ADD_PROFILE_IMAGE_ROUTE = `${AUTH_ROUTES}/add-profile-image`;
export const REMOVE_PROFILE_IMAGE_ROUTE = `${AUTH_ROUTES}/remove-profile-image`
export const LOGOUT_ROUTE = `${AUTH_ROUTES}/logout`


export const CONTACTS_ROUTES = 'api/contacts';
export const SEARCH_CONTACTS_ROUTES = `${CONTACTS_ROUTES}/search`
export const GET_DM_CONTACTS_ROUTES = `${CONTACTS_ROUTES}/get-contacts-for-dm`
export const GET_ALL_CONTACT_ROUTE = `${CONTACTS_ROUTES}/get-all-contacts`
// /auth     → login page
// /chat     → chat page
// /profile  → profile page
export const MESSAGES_ROUTES = 'api/messages';
export const GET_ALL_MESSAGES_ROUTE = `${MESSAGES_ROUTES}/get-messages`
export const UPLOAD_FILE_ROUTE = `${MESSAGES_ROUTES}/upload-file`

//This are for frontend to talk to backend if u noteice its API/Auth
export const CHANNEL_ROUTES = 'api/channel';
export const CREATE_CHANNEL_ROUTES = `${CHANNEL_ROUTES}/create-channel`
export const GET_USER_CHANNELS_ROUTES = `${CHANNEL_ROUTES}/get-user-channels`
export const GET_ALL_CHANNEL_MESSAGES_ROUTES = `${CHANNEL_ROUTES}/get-channel-messages`
///api/auth/login      → checks credentials, returns token
///api/auth/userInfo   → fetches user data from database

//   /userinfo is like for u to do router.get('/userinfo')....