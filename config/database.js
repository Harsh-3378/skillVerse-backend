const mongoose = require('mongoose');
require('dotenv').config();

exports.dbConnect = ()=>{
    mongoose.connect(process.env.MONGODB_URL)
    .then(()=>console.log('DataBase Connected Successfuly'))
    .catch((error)=>{
        console.log("DateBase Conncetion Failed");
        console.log(error);
    })
};