// used to verify the token 
import jwt from "jsonwebtoken";


export const verifyToken = (request, response, next) => {
    const token = request.cookies.jwt;
    if(!token) return response.status(401).send("You are not authenticated!")
    jwt.verify(token, process.env.JWT_KEY, async(err, payload) => {
        if(err) return response.status(403).send('Token is not valid!');
        request.userId = payload.userId;
        next(); //go to the next middlewear and passes request.userId to the next middle wear which is getUserInfo
    })
    //payload is the data inside the token

//jwt has a function verify so u put in the token to see whether or not it matches ur JWT KEY then u are authenticated 
};