const jwt = require("jsonwebtoken");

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