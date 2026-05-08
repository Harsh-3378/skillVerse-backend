const User = require("../models/User");
const mailSender = require('../utils/mailSender');
const bcrypt = require('bcrypt')
const crypto = require('crypto')
require("dotenv").config();



exports.resetPasswordToken = async (req, res)=>{
    try{
        //get email from req ki body
        const email = req.body.email;

        //check user for this email
        const user = await User.findOne({email:email});
        if(!user){
            return res.status(401).json({
                success: false,
                message: 'your email is not registered with us'
            })
        }

        //generate token

        const token = crypto.randomUUID();

        //update user by adding token and expireation time
         await User.findOneAndUpdate({email:email}, {token:token, resetPasswordExpires:Date.now() + 5*60*1000}, {new:true})
    
        //create url
        const url = `${process.env.FRONTEND_URL}/update-password/${token}`;

        //send mail containg the url
        await mailSender(email, 'Password Reset Link', `Password Reset Link: ${url}`);

        return res.json({
            success:true,
            message:'email sent successfuly '
        })
    }
    catch(error){
        console.log(error);
        return res.status(500).json({
            success: false,
            message: "something went wrong while reset password"
        })
    }
    
}

exports.resetPassword = async (req, res)=>{
    try{
            //data fetch
            const {password, confirmPassword, token} = req.body
            //validation
            if(password !== confirmPassword){
                return res.json({
                success:false,
                message:'password not mathching'
                })
            }
            //get userdetails from db using token
            const userDetails = await User.findOne({token:token})
            //if no-entry
            if(!userDetails){
                return res.json({
                    success:false,
                    message: 'Token is invalid'
                })
            }
            //token time check
            if(userDetails.resetPasswordExpires < Date.now()){
                return res.json({
                    success:false,
                    message:'token is expired, please regenerate your token'
                })
            }

            //hash pwd
            const hashedPassword = await bcrypt.hash(password, 10);
            //update pwd
            await User.findOneAndUpdate({token:token},{password:hashedPassword},{new:true});

            return  res.status(200).json({
                success:true,
                message:'Password reset Successful'
            })
    }
    catch(error){
        console.log(error);
    }
}