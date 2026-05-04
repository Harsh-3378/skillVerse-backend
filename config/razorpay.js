const Razorpay = require('razorpay');
require('dotenv').config()

console.log(`razorpay_key->${process.env.RAZORPAY_KEY} = razorpay_secret->${process.env.RAZORPAY_SECRET}`);


exports.instance = new Razorpay({
    key_id: process.env.RAZORPAY_KEY,
    key_secret:process.env.RAZORPAY_SECRET
})
