const express = require('express');
const router = express.Router();
const { RegisterUser, loginFunction, getLatestStats, getAdminStats, getPastStats, storeVitals, storeMenstrualTrack, addAccessUser, updateStats, superAdminStats,getAllPrevMensesStats, latestMensesTrack} = require('../controller/controller');
const loginMiddleware = require('../middlewares/loginmiddleware');
const adminMiddleware = require('../middlewares/adminmiddleware');
const superadminMiddleware = require('../middlewares/superadminmiddleware');

router.post('/register', RegisterUser); //for registering the user
router.post('/login', loginFunction);//for logging in the user
router.get('/admin/stats', loginMiddleware, adminMiddleware, getAdminStats); //for getting the stats for an admin
router.get('/stats/latest', loginMiddleware, getLatestStats); //for getting the latest stats of a particular user
router.get('/stats/past', loginMiddleware, getPastStats); // for getting all the past stored stats of a particular user
router.post('/store/vitals', loginMiddleware, storeVitals); // for storing vitals of a particular user
router.post('/add/accessUsers', loginMiddleware, addAccessUser); //for adding the access to a particular user's stats under an admin
router.post('/store/menstrualTrack', loginMiddleware, storeMenstrualTrack); // for storing the menstrual track and getting the next menstrual date and ovulation date
router.put('/stats/update', loginMiddleware,updateStats); // for updating any userInfo or basicStats of a particular user
router.get('/superadmin/stats', loginMiddleware, superadminMiddleware, superAdminStats); // getting the stats for a super-admin
router.get('/stats/mensesTrack/past', loginMiddleware, getAllPrevMensesStats); //getting all the previous menstrual stats stored for a user
router.get('stats/mensesTrack/latest', loginMiddleware, latestMensesTrack); // getting the previous stats ka aata

module.exports = router;