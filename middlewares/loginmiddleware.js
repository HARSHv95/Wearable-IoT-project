const jwt = require("jsonwebtoken");

//middleware to check whether u r logged in or not using the bearer token provided and it also decodes the token and store it in req.user
const loginMiddleware = (req, res, next) => {
    const token = req.headers.authorization?.split(" ")[1];
    
    if (!token) {
        return res.status(401).json({ 
            message: "Access denied, no token provided." 
        });
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET_KEY);
        req.user = decoded;
        next();
    } catch (error) {
        return res.status(500).json({ 
            message: error.message 
        });
    }
}

module.exports = loginMiddleware;