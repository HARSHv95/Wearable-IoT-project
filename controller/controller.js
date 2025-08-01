const User = require('../models/User');
const HealthStats = require('../models/HealthStats');
const jwt = require("jsonwebtoken");
const bcryptjs = require

//function to register a new user
const RegisterUser = async(req, res) => {
    try{
        //the required fields for registration
        const {fullname, username , email, number, type, gender,age,height, weight } = req.body;
        const password = type === "google" ? "GoogleLogin123" : req.body.password;//default password for google login otherwise using the password given by the user
        const role = req.body.role || "user"; //default role is user
        
        //checking if the user is already registered
        const checkEmailExists = await User.findOne({email : email});
        const checkMobileExists = await User.findOne({PhoneNumber : number});

        //returning error if the user is already registered
        if(checkEmailExists || checkMobileExists){
            var resString = "";
            resString += checkEmailExists ? "Email " : "";
            resString += checkMobileExists ? "Mobile Number" : "";
            resString += " already exists";
            return res.status(400).json({message: resString});
        }

        //creating the hash for the password to store in the database
        const salt = await bcryptjs.genSalt(10);
        const hashedPassword = await bcryptjs.hash(password, salt);

        //creating a new user object for the database and entering the details given by the user
        const newUser = new User({
            username: username,
            email: email,
            password: hashedPassword,
            PhoneNumber: number,
            role : role,
            loginType : type
        });

        //saving the user object in the database
        await newUser.save();


        //creating a unique ID for the user based on email and phone number
        const ID = email.split('@')[0] + number;

        //creating a new health stats object for the user
        const newBasicStats = {
            fullname : fullname,
            gender : gender,
            height : (height) ? `${height}` : "NA",
            weight: (weight) ? `${weight}` : "NA",
            bmi : (req.body.height && req.body.weight) ? `${weight*100/height}` : "NA",
            age : age,
        }
        
        //creating a new health stats object with the user ID and basic stats
        const newStats = new HealthStats({
            ID: ID,
            basicStats: newBasicStats,
            accessUsers: [ID],
        });

        //saving the health stats object in the database
        await newStats.save();
        
        //returning success message to the user
        return res.status(201).json({message: "User registered successfully"});
    }
    catch(error){
        //returning error message if there is an error
         return res.status(500).json({
            success : false,
            message :  error.message
        });
    }
}

//login function to authenticate the user
const loginFunction = async(req, res)=> {
    try{
        //checking if the user has provided email or phone number
        const email = req.body.email;
        const PhoneNumber = req.body.number;
        
        //checking if the useer provided email or phone number is present in the database
        const checkUserExists = await User.findOne({$or : [{PhoneNumber : PhoneNumber}, {email : email}]});

        //if it is not present then returning error message
        if(!checkUserExists){
            return res.status(400).json({
                success : false,
                message : "Register first to Login!!!!"
            });
        }
        
        //if the user is registered using google then the password is not required
        const password = (checkUserExists.loginType === "google") ? "GoogleLogin123" : req.body.password;
        //checking if the password provided by the user matches the password stored in the database(i.e hashed password)
        const passCheck = await bcryptjs.compare(password, checkUserExists.password);

        //if the password does not match then returning error message
        if(!passCheck){
            return res.status(400).json({
                success : false,
                message : "Incorrect Password!!"
            })
        }
        
        //getting the id using the email and phone number of the user to fetch the health stats
        const ID = checkUserExists.email.split('@')[0] + checkUserExists.PhoneNumber;
        const UserStats = await HealthStats.findOne({ID: ID});

        // console.log(UserStats);


        //creating a JWT token for the user with the basic user details and access users
        const accessToken = await jwt.sign({
            username : checkUserExists.username,
            email : checkUserExists.email,
            role : checkUserExists.role,
            number : checkUserExists.PhoneNumber,
            accessUsers : UserStats.accessUsers,
            gender: UserStats.basicStats.gender
        }, process.env.JWT_SECRET_KEY);

        //returning success message with the access token
        return res.status(200).json({
            success : true,
            message : "Login Successfull!!!",
            accessToken : accessToken
        })

        
    }
    catch(error){
        //returning error message if there is an error
        return res.status(500).json({
            success : false,
            message : error.message
        });
    }
}

//function to get the latest health stats of the user
const getLatestStats = async(req, res)=>{
    try{
        //getting the user ID from the email and phone number of the user which is stored in req.user by login middleware
        const userId = req.user.email.split('@')[0] + req.user.number;
        //getting the health stats of the user from the database using the user ID
        const stats = await HealthStats.findOne({ID: userId});

        //if the user does not have any health stats then returning error message
        if(!stats || stats.vitals.length === 0){
            return res.status(404).json({
                success : false,
                message : "No health stats found for this user"
            })
        }
        
        //getting the latest health stats from the vitals array of the user
        const latestvitals = stats.vitals[stats.vitals.length - 1];

        //returning success message with the latest health stats
        return res.status(200).json({
            success : true,
            message : "Latest health stats retrieved successfully",
            data : latestvitals
        });
    }
    catch(error){
        //returning error message if there is an error
        return res.status(500).json({
            success : false,
            message : error.message
        });
    }
}

//function to get all the stored health stats of the user in the database
const getPastStats = async(req, res)=>{
    try{
        //getting the user ID from the email and phone number of the user which is stored in req.user by login middleware
        const userId = req.user.email.split('@')[0] + req.user.number;
        const stats = await HealthStats.findOne({ID: userId});

        //if the user does not have any health stats then returning error message
        if(!stats || stats.vitals.length === 0){
            return res.status(404).json({
                success : false,
                message : "No health stats found for this user"
            })
        }

        //returning success message with all the health stats of the user
        //sorting the vitals array in descending order of timestamp
        return res.status(200).json({
            success : true, 
            message : "Past health stats retrieved successfully",
            vitals : stats.vitals.sort((a, b) => b.timestamp - a.timestamp),
            basicStats : stats.basicStats
        });
    }
    catch(error){
        //returning error message if there is an error
        return res.status(500).json({
            success : false,
            message : error.message
        })
    }
}

//function to store the health vitals of the user in the database
const storeVitals= async(req, res)=>{
    try{
        //getting the user ID from the email and phone number of the user which is stored in req.user by login middleware
        const userId = req.user.email.split('@')[0] + req.user.number;
        const stats = await HealthStats.findOne({ID: userId});
        
        //checking if the user has any health stats in the database
        if(!stats){
            return res.status(400).json({
                success : false,
                message : "User stats not found"
            })
        }

        //the required fields for storing the health vitals
        const {HeartRate, HRV, spo2, respiratoryRate, bodyTemp, stepCount, steplength, speed, distance} = req.body;

        //creating a new vitals object with the current timestamp and the health vitals provided by the user
        const newVitals = {
            timestamp: Date.now(),
            HeartRate: HeartRate ? `${HeartRate}` :"NA",
            HRV : HRV ? `${HRV}` : "NA",
            spo2 : spo2 ? `${spo2}`: "NA",
            respiratoryRate : respiratoryRate ? `${respiratoryRate}`: "NA",
            bodytemp : bodyTemp ? `${bodyTemp}` : "NA",
            stepcount : stepCount ? `${stepCount}`: "NA",
            steplength : steplength ? `${steplength}` : "NA",
            speed : speed ? `${speed}` : "NA",
            distance : distance ? `${distance}` : "NA",
            v02max : (HeartRate && HRV) ? `${15.3*(HeartRate+HRV/HeartRate)}` : "NA",
            StressScore : (HRV) ? `${100 - HRV}` : "NA",
            StrainScore : "NA",
            RecoveryRate : "NA",
            BloodPressure : "NA",
            CaloriesBurned : "NA"
        };

        //appending the new vitals object to the vitals array of the user health stats
        stats.vitals.push(newVitals);

        //saving the updated health stats in the database
        await stats.save();

        //returning success message with the new vitals object
        return res.status(201).json({
            success : true,
            message : "Vitals stored successfully!!",
            storedData : newVitals
        });
        
    }
    catch(error){
        //returning error message if there is an error
        return res.status(500).json({
            success : false,
            message : error.message
        })
    }
}

//storing menstrual tracking data
const storeMenstrualTrack = async(req, res)=>{
    try{
        //checking the gender criteria for menstrual tracking
        if(req.user.gender === "Male"){
            return res.status(400).json({
                success : false,
                message : "Menstrual tracking is not applicable"
            })
        }

        //getting the user ID from the email and phone number of the user which is stored in req.user by login middleware
        const userId = req.user.email.split('@')[0] + req.user.number;
        const stats = await HealthStats.findOne({ID: userId});

        //chechking if document with userId exists in the database or not
        if(!stats){
            return res.status(400).json({
                success : false,
                message : "User stats not found"
            })
        };

        //getting the period date from the request body or using the current date if not provided
        const periodDate = (req.body && req.body.periodDate) ? new Date(req.body.periodDate):  new Date();

        //checking if the stats document already has menstrual tracking data or just been initialized
        if(!stats.basicStats.mensesTrack){
            //if not initialized, then initializing the menstrual tracking data with the current period date
            const prevovulationDate = new Date(periodDate);
            //and setting the previous ovulation date to 14 days before the period date
            prevovulationDate.setDate(periodDate.getDate() - 14);
            //creating a new menstrual tracking object with the array of period date and array of previous ovulation date
            const newStat = {
                previousMensesDate : [periodDate],
                previousOvulationDate : [prevovulationDate],
                averageCycleLength : 28,
            }

            //storing the new menstrual tracking data in the basic stats of the user
            stats.basicStats.mensesTrack = newStat;
            
            //saving the updated health stats in the database
            await stats.save();


            //calculating the next period date and next ovulation date based on the initialized period date
            //assuming a standard cycle length of 28 days
            const nextPeriodDate = new Date(periodDate);
            nextPeriodDate.setDate(periodDate.getDate() + 28);
            const nextOvulationDate = new Date(periodDate);
            nextOvulationDate.setDate(nextPeriodDate.getDate() - 14);

            //returning success message with the next period date and next ovulation date
            return res.status(200).json({
                success : true,
                message : "Menstrual tracking data stored successfully",
                nextPeriodDate: nextPeriodDate,
                nextOvulationDate: nextOvulationDate
            });
        }

        //going through this process if the menstrual tracking data is already initialized
        //pushing the new period date to the previous menses date array
        var periodArray = stats.basicStats.mensesTrack.previousMensesDate;
        periodArray.push(periodDate);
        
        //calculating the average cycle length based on the period dates
        var sum = 0;
        for(let i = 1; i< periodArray.length; ++i){
            sum += (periodArray[i] - periodArray[i-1]) / (1000 * 60 * 60 * 24);
        }

        //calculating the average cycle length by dividing the sum of differences by the number of periods minus one
        const averageCycleLength = Math.round(sum / (periodArray.length - 1));

        //calculating the next period date and next ovulation date based on the average cycle length calculated
        const nextPeriodDate = new Date(periodDate);
        nextPeriodDate.setDate(periodDate.getDate() + averageCycleLength);
        const nextOvulationDate = new Date(periodDate);
        nextOvulationDate.setDate(nextPeriodDate.getDate() - 14);

        //updating the basic stats of the user with the new menstrual tracking data
        stats.basicStats.mensesTrack.previosMensesDate = periodArray;
        stats.basicStats.mensesTrack.previousOvulationDate.push(nextOvulationDate);
        stats.basicStats.mensesTrack.averageCycleLength = averageCycleLength;

        //saving the updated health stats in the database
        await stats.save();

        //returning success message with the next period date and next ovulation date
        return res.status(200).json({
            success : true,
            message : "Menstrual tracking data stored successfully",
            nextPeriodDate: nextPeriodDate,
            nextOvulationDate: nextOvulationDate
        });
        
    }
    catch(error){
        //returning error message if there is an error
        return res.status(500).json({
            success : false,
            message : error.message
        })
    }
}

//function to get all the previous menstrual tracking data of the user
const getAllPrevMensesStats = async(req, res)=>{
    try{
        //checking the gender criteria for mentrual tracking
        if(req.user.gender === "Male"){
            return res.status(400).json({
                success : false,
                message : "Menstrual tracking is not applicable"
            })
        }
        //getting the user ID from the email and phone number of the user which is stored in req.user by login middleware
        const userId = req.user.email.split('@')[0] + req.user.number;
        const stats = await HealthStats.findOne({ID: userId});

        //checking whether the health stats are present or not
        if(!stats || !stats.basicStats.mensesTrack){
            return res.status(404).json({
                success : false,
                message : "No menstrual tracking data found for this user"
            });
        }

        //returning an array of all the previous menstrual dates and previous ovulation dates
        return res.status(200).json({
            success : true,
            message : "Menstrual tracking data retrieved successfully",
            previosMensesArray : stats.basicStats.mensesTrack.previousMensesDate,
            previousOvulationArray : stats.basicStats.mensesTrack.previousOvulationDate,
            averageCycleLength : stats.basicStats.mensesTrack.averageCycleLength
        });
        
    }
    catch(error){
        //returning error message if there is an error
        return res.status(500).json({
            success : false,
            message : error.message
        })
    }
}

//function to get the stats as an admin
const getAdminStats = async(req, res)=>{
    try{
        //getting the user ID from the email and phone number of the user which is stored in req.user by login middleware
        const userId = req.user.email.split('@')[0] + req.user.number;
        const stats = await HealthStats.findOne({ID: userId});

        //checking whether the health stats are present or not
        if(!stats || stats.vitals.length === 0){
            return res.status(404).json({
                success : false,
                message : "No health stats found for this user"
            });
        }

        //getting the list of all the ids that the admin has access to
        const accessUsers = stats.accessUsers;
        
        //getting all the health stats of the user that the admin has access to and storing the object in the dictionary
        let responseData = {};

        for (let index = 0; index < accessUsers.length; index++) {
            const element = accessUsers[index];
            const userData = await HealthStats.findOne({id: element});
            
            //only appending the latest vitals and basic stats of the user
            if(userData && userData.vitals.length > 0){
                const latestVitals = userData.vitals.sort((a, b) => b.timestamp - a.timestamp)[0];
                responseData[userData.basicStats.fullname] = { ...userData.basicStats, ...latestVitals};
            } else {
                responseData[userData.basicStats.fullname] = "No data available";
            }  
        }

        //returning a dictionary of objects where keys are the username of the particular user
        return res.status(200).json({
            success : true,
            message : "Admin stats retrieved successfully",
            data : responseData
        });
        
    }
    catch(error){
        //returning an error message if there is an error
        return res.status(500).json({
            success : false,
            message : error.message
        })
    }
}

//function to add users under a particular admin
const addAccessUser = async(req, res) => {
    try{
        //getting the user ID from the email and phone number of the user which is stored in req.user by login middleware
        const userId = req.user.email.split('@')[0] + req.user.number;
        const stats = await HealthStats.findOne({ID: userId});

        //checking whether the stats exists or not
        if(!stats){
            return res.status(404).json({
                success : false,
                message : "User stats not found"
            });
        }

        //getting the array of usernames from the request body that are to be added under the admin
        const {accessUserName} = req.body.addUsers;

        //iterating through the array and storing all the unique userID in the accessUsers array of the admin in the database
        for(let i = 0; i < accessUserName.length; i++){
            const user = await User.findOne({username: accessUserName[i]});
            if(user){
                stats.accessUsers.push(user.email.split('@')[0] + user.PhoneNumber);
            }
        }

        //saving the stats of the admin
        await stats.save();

        //returning success message
        return res.status(200).json({
            success : true,
            message : "Access user added successfully"
        });
    }
    catch(error){
        //returning an error message if there is an error
        return res.status(500).json({
            success : false,
            message : error.message
        });
    }
}

//function to update some user info and basic stats
const updateStats = async(req, res)=>{
    try{
        //getting the user ID from the email and phone number of the user which is stored in req.user by login middleware
        const userId = req.user.email.split('@')[0] + req.user.number;
        const stats = await HealthStats.findOne({ID: userId});

        //checking whether the stats exists or not
        if(!stats){
            return res.status(404).json({
                success : false,
                message : "User stats not found"
            });
        }

        //getting the doc of the users info from the database
        const userInfo = await User.findOne({email: req.user.email});

        // checking if there exists any info that is provided in the request body that needs to replaced and replacing it.
        userInfo.email = req.body.email ? req.body.email : userInfo.email;
        userInfo.PhoneNumber = req.body.number ? req.body.number : userInfo.PhoneNumber;
        userInfo.role = req.body.role ? req.body.role : userInfo.role;

        stats.ID = userInfo.email.split('@')[0] + userInfo.PhoneNumber;
        stats.basicStats.fullname = req.body.fullname ? req.body.fullname : stats.basicStats.fullname;
        stats.basicStats.age = req.body.age ? req.body.age : stats.basicStats.age;
        stats.basicStats.height = req.body.height ? `${req.body.height}` : stats.basicStats.height;
        stats.basicStats.weight = req.body.weight ? `${req.body.weight}` : stats.basicStats.weight;
        stats.basicStats.bmi = (stats.basicStats.height != "NA" && stats.basicStats.weight != "NA") ? `${Number(stats.basicStats.weight)*100*100/(Number(stats.basicStats.height)*Number(stats.basicStats.height))}` : stats.basicStats.bmi;
        stats.basicStats.gender = req.body.gender ? req.body.gender : stats.basicStats.gender;
        
        //saving the stats and userInfo
        await userInfo.save();
        await stats.save();

        //returning success message
        return res.status(200).json({
            success : true,
            message : "User stats updated successfully",
        });
    }
    catch(error){
        //returning an error message if there is an error
        return res.status(500).json({
            success : false,
            message : error.message
        });
    }
}

//function to get stats for super-admin
const superAdminStats = async(req, res)=>{
    try{
        //getting all the users that stored in the database
        const allUsers = await User.find({});
        const resData = {};
        
        //iterating through all then users and creating their userID and getting their latest vitals and basic stats and storing them in the dictionary with the key as their usernames
        for(const user of allUsers){
            const userId = user.email.split('@')[0] + user.PhoneNumber;
            const stats = await HealthStats.findOne({ID: userId});

            if(stats && stats.vitals.length > 0){
                const latestVitals = stats.vitals.sort((a, b) => b.timestamp - a.timestamp)[0];
                resData[user.username] = {
                    fullname: stats.basicStats.fullname,
                    vitals : latestVitals,
                    basicStats: stats.basicStats
                };
            } else {
                resData[user.username] = {
                    fullname: stats.basicStats.fullname,
                    vitals: "No data available",
                    basicStats: stats.basicStats
                }
            }
        }

        //returning the dictionary of all the stats
        return res.status(200).json({
            success : true,
            message : "Super admin stats retrieved successfully",
            data : resData
        });
        
    }
    catch(error){
        //returning an error message if there is an error message
        return res.status(500).json({
            success : false,
            message : error.message
        })
    }
}

//function to get the latest Menstrual track of a particular user
const latestMensesTrack = async(req, res)=>{
    try{
        //condition to check whether the user is female or not
        if(req.user.gender === "Male"){
            return res.status(400).json({
                success : false,
                message : "Menstrual tracking is not applicable."
            })
        }

        //creating the id to using the email and number stored in req.user from the loginMiddleware to find the healthstats
        const userId = req.user.email.split("@")[0] + req.user.number;
        const stats = await HealthStats.findOne({ID : userId});

        //checking whether the stats exists or not
        if(!stats){
            return res.status(400).json({
                success : false,
                message : "No stats are found for the user"
            })
        }

        //checking whether there are previous mensesTrack are stored for the user or not
        if(!stats.mensesTrack){
            return res.status(400).json({
                success : false,
                message : "No menstrual track stored for the user"
            })
        }

        //storing all the response data in a object
        const resData ={
            PreviousperiodDate : stats.mensesTrack.previousMensesDate[stats.mensesTrack.previousMensesDate.length -1],
            PreviousOvulationDate : stats.mensesTrack.previousOvulationDate[stats.mensesTrack.previousOvulationDate.length -1],
            avegrageCycleLength : stats.mensesTrack.avegrageCycleLength
        };
        
        //returning the success message with the response Data
        return res.status(200).json({
            success : true,
            message : "Latest stats for the user retrived successfully",
            data : resData
        });
    }
    catch(error){
        //returning an error message if there is an error
        return res.status(500).json({
            success : false,
            message : error.message
        })
    }
}

//exporting all functions
module.exports = {RegisterUser, loginFunction, getLatestStats, getAdminStats, getPastStats, storeVitals, storeMenstrualTrack, addAccessUser, updateStats, superAdminStats, getAllPrevMensesStats, latestMensesTrack};