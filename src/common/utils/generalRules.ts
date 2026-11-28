import * as z from "zod"
import { GenderEnum } from "../enum/user.enum.js"


export const generalRules = {
    fName : z.string().trim().min(3).max(20),
    lName : z.string().trim().min(3).max(20),
    password : z.string().regex(/^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d]{8,}$/),
    cPassword : z.string().regex(/^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d]{8,}$/),
    gender : z.enum(GenderEnum),
    phone : z.string().regex(/^(\+20|0020|0)1[0125][0-9]{8}$/),
    email : z.string().email(),
    otp : z.string().regex(/^[0-9]{6}$/),

}