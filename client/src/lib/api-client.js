import axios from "axios"
import { HOST } from "@/utils/constants"

const apiClient = axios.create({
    baseURL: HOST,
})

export default apiClient
//This file sets up a pre-configured axios instance so you don't have to repeat settings every time.
//Without this file you'd have to type the full URL every time in every component:
//  in LoginPage.jsx
// axios.post("http://localhost:3001/api/auth/login", data)

//  in SignupPage.jsx
// axios.post("http://localhost:3001/api/auth/signup", data)

//  in ChatPage.jsx
// axios.get("http://localhost:3001/api/messages")


// With apiClient you just do:
// js// in LoginPage.jsx
// apiClient.post("/api/auth/login", data)

// // in SignupPage.jsx
// apiClient.post("/api/auth/signup", data)

// // in ChatPage.jsx
// apiClient.get("/api/messages")

//axios.create() just means "make me a copy of axios with these settings already baked in":