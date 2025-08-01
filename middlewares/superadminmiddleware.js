//middleware to check whether the user is super-admin or not
const superadminMiddleware = async (req, res, next) => {
    try{
        const role = req.user.role;

        if(role !== "super-admin"){
            return res.status(403).json({
                success: false,
                message: "Access denied, super-admin privileges required."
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

module.exports = superadminMiddleware;