import { EventEmitter } from "node:events";

export const eventEmiter = new EventEmitter();

eventEmiter.on("confirm_email" , async(fn)=>{
    fn();
})

eventEmiter.on("forget_password" , async(fn)=>{
    fn();
})