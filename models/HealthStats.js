const mongoose = require('mongoose');

const vitalsSchema = new mongoose.Schema({
    timestamp : {
        type : Date,
        default : Date.now
    },

    HeartRate :{
        type: String,
        required : true
    },

    HRV: {
        type : Number,
        required: true
    },

    spo2 : {
        type : String,
        required: true
    },

    respiratoryRate : {
        type : String,
        required: true
    },

    bodytemp : {
        type : String,
        required : true
    },

    stepcount :  {
        type : String, 
        required: true
    },

    steplength : {
        type : String,
        required : true
    },
    speed : {
        type : String, 
        required : true
    },
    distance : {
        type : String, 
        required : true
    },

    vo2max : {
        type : String,
    },

    StressScore : {
        type : String,
    },

    StrainScore : {
        type : String,
    },
    RecoveryRate : {
        type : String,
    },
    BloodPressure : {
        type : String,
    },
    CaloriesBurned : {
        type : String,
    }
});

const mentrualSchema = new mongoose.Schema({
    previousMensesDate : {
        type : [Date],
    },
    previousOvulationDate : {
        type : [Date],
    },
    
    averageCycleLength : {
        type : Number,
        required : true
    },
})

const basicStats = new mongoose.Schema({
    fullname : {
        type : String,
        required : true
    },
    gender : {
        type : String,
        required : true
    },
    height : {
        type : String,
        required : true
    },
    weight : {
        type : String,
        required : true
    },
    bmi : {
        type : String,
        required : true
    },
    age : {
        type : String,
        required : true
    },
    mensesTrack : {
        type : mentrualSchema
    }
});

const StatsSchema = new mongoose.Schema({
    ID : {
        type: String,
        required: true,
        unique: true
    },
    basicStats : {
        type : basicStats,
        default : {}
    },
    vitals : {
        type : [vitalsSchema],
        default : []
    },
    accessUsers : {
        type : [String],
    }
});

module.exports = mongoose.model('HealthStats', StatsSchema);