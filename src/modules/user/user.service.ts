import {Request , Response, NextFunction } from "express";
import successResponse from "../../common/utils/success.response.js";


class UserService{
    
    constructor(){}

    getProfile = successResponse((req : Request , res : Response , next : NextFunction) =>{
        const user = req.user;
        return {data : user};
    })

}

export default new UserService();