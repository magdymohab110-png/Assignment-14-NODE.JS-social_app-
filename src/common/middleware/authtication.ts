import { NextFunction, Request , Response } from "express";
import { AppError } from "../utils/globalErrorHandling.js";
import jwt, { JwtPayload }  from 'jsonwebtoken';
import { ACCESS_TOKEN_SIGNTURE } from "../../config/config.service.js";
import { UserRepository } from "../../DB/repositories/user.repository.js";
import { CompareSync } from "../security/hash.js";


export const authentication = async(req : Request,res : Response ,next : NextFunction)=>{
    const {authorization} = req.headers;
     const [prefix , token] = authorization?.split(" ") as string[];
     console.log("AUTH HEADER:", JSON.stringify(req.headers.authorization));

    if(!token){
        throw new AppError(" token is required" , 400);
    }

   switch(prefix){
    case "Basic" : 

    const data = Buffer.from(token , "base64").toString();
    const [email , password] = data?.split(":");
    console.log({email , password});
    
    const emailLowerCase = email?.toLocaleLowerCase()
  

    const userExist = await new UserRepository().findOne({filter : {email : emailLowerCase as string}});
    if(!userExist){
      throw new AppError("email not exist" , 404);
    }

    if(!await CompareSync({plainText : password as string , Encrypted : userExist.password})){
      throw new AppError("password invalid not exist" , 404);
    }

    req.user = userExist;
    return next();
    
    case "Bearer" :
   const verifyToken = jwt.verify(token as string , ACCESS_TOKEN_SIGNTURE) as JwtPayload;
    console.log({token});

    if(!verifyToken) throw new AppError("token invalid" , 400);

        const userById = await new UserRepository().findByIdUser({
        id: verifyToken.id,
    });

        if (!userById) {
        throw new AppError("user not found", 404);
    }

        req.user = userById;
    return next();

    default:
    throw new AppError("invalid token prefix", 401);
   }
    
    


};
