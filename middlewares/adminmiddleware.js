//middleware to check whether u r a admin or not
const adminMiddleware = (req, res, next) => {
    try{
        const role = req.user.role;

        if(role !== 'admin'){
            return res.status(403).json({
                success: false,
                message: "Access denied, admin privileges required."
            });
        }
        next();
    }
    catch(error){
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
}

module.exports = adminMiddleware;
