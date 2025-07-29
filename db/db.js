const mongoose = require('mongoose');

const connectToDb = async()=>{
    try{
        //connecting to the database by the url in the .env file
        await mongoose.connect(process.env.DB_URL);
        console.log('Database connected successfully!!!');
    }
    catch(e){
        //stoping the server hosting if it is not connected to the database
        console.log(e.message);
        process.exit(1);
    }
}

module.exports = connectToDb;