// middleware/adminAuth.js

/**
 * Middleware to check if the authenticated user has the 'admin' role.
 * * NOTE: This middleware assumes that an 'authenticate' middleware 
 * has already run and attached the user object (req.user) to the request.
 */
const isAdmin = (req, res, next) => {
    // 1. Basic Check: Ensure the user object exists (i.e., they are logged in)
    if (!req.user || !req.user.role) {
        // If not authenticated or role is missing, deny access
        return res.status(401).json({ 
            success: false, 
            msg: 'Authentication required to access this resource.' 
        });
    }

    // 2. Role Check: Check if the user's role is 'admin'
    if (req.user.role === 'Admin') {
        // If they are an admin, grant access by calling next()
        next();
    } else {
        // If the role is anything else (e.g., 'user'), deny access
        return res.status(403).json({ 
            success: false, 
            msg: 'Forbidden. This resource requires administrative privileges.' 
        });
    }
};

module.exports = 
{
    isAdmin
}
