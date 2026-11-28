import express, { NextFunction, Request , Response } from "express"
import { ALLOW_ORIGINS, PORT } from "./config/config.service.js";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import successResponse from "./common/utils/success.response.js";
import cors from "cors"
import  { AppError,globalErrorHandling } from "./common/utils/globalErrorHandling.js";
import authRouter from "./modules/auth/auth.controller.js";
import connectionDB from "./DB/connectionDB.js";
import RedisService from "./DB/redis.connection.js"
import userRouter from "./modules/user/user.controller.js";
import { S3Service } from "./common/service/s3.service.js";
import {pipeline} from "stream/promises"
const app = express();
const port = PORT;
const limiter = rateLimit({
    windowMs : 60*1000*5,
    limit : 30,
    message:{
        success : false,
        message : "Too many requests , STOP IT !!!"
    }
})

const bootstrap = async()=>{
app.use(cors({
     origin : function(origin : string | undefined , cb : (err:Error | null , allow?:boolean) => void ){
        if([...ALLOW_ORIGINS , undefined].includes(origin)){
            cb(null,true)
        }
        else{
            cb(new Error("not allowed origin"))
        }
    }
}
))

    app.use(express.json() , helmet() ,limiter);
    
    // DB
    await connectionDB();
    await RedisService.connect();


   app.get("/" , successResponse(()=>{}));
   
// ================ get upload files =================
app.get("/upload/all",successResponse(async(req : Request , res : Response , next : NextFunction)=>{

    const {folderName} = req.query as {folderName : string};
    const {Contents} = await new S3Service().getUploadFiles(folderName);
    const data = Contents?.map((file)=>{
        return {key : file.Key}
    })
    return{
        data : data
    }
}))

// ================ get pre signed url =================

app.get("/upload/get-pre-signed-url/*path",successResponse(async(req : Request , res : Response , next : NextFunction)=>{

    const {path} = req.params as {path : string[]};
    const Key = path.join("/");
    const {download} = req.query as {download : string};
    const url = await new S3Service().getPreSignedUrl({Key , download : download ?? undefined});
    return{
        data : url
    }
}))


// router
app.use("/auth" , authRouter);
app.use("/user" , userRouter);


// ================ get Upload File =================

app.get("/get-upload/*path",successResponse(async(req : Request , res: Response , next : NextFunction)=>{
    const {path} = req.params as {path : string[]};
    const {download} = req.query
    const Key = path.join("/");
    const result = await new S3Service().getUploadFile(Key);
    const stream = result.Body as NodeJS.ReadableStream ;

res.setHeader("Content-type" , result.ContentType!);
res.setHeader("cross-origin-resource-policy" , "cross-origin") 

if(download && download == "true"){
res.setHeader("content-disposition" , `attachment; filename="${path.pop()}"`); 
}
await pipeline(stream , res);
    
}))

// ================ delete uploaded file =================
app.delete("/upload",successResponse(async(req : Request , res : Response , next : NextFunction)=>{

    const {key} = req.query as {key : string};
    const data = await new S3Service().deleteUploadFile(key);

    return{
        data
    }
}))

// ================ delete uploaded files =================

app.delete("/upload/all",successResponse(async(req : Request , res : Response , next : NextFunction)=>{

    const {keys} = req.body as {keys : string[]};
    const data = await new S3Service().deleteUploadFiles(keys);

    return{
        data
    }
}))


// ================ delete folder =================
app.delete("/upload/folder",successResponse(async(req : Request , res : Response , next : NextFunction)=>{

    const {folderName} = req.query as {folderName : string};
    const data = await new S3Service().deleteFolder(folderName);
    return{
        data : data
    }
}))


app.use("{/*demo}" , (req : Request , res : Response ,next : NextFunction)=>{
    
    throw new AppError(`URL : ${req.originalUrl} with method ${req.method} not exist` , 404);
})


app.use(globalErrorHandling);

app.listen(port , ()=>{
    console.log(`server is running in port ${port}`);
})

}



export default bootstrap;