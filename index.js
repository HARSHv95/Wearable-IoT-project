require('dotenv').config();
const express = require('express');
const app = express();
const PORT = process.env.PORT;
const router = require("./routes/routes");
const connectToDb = require('./db/db');

connectToDb();

app.use(express.json());
app.use('/app/auth/', router);

app.listen(PORT , ()=>{
    console.log(`Server is running on port ${PORT}`);
})