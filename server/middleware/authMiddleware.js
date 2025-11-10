import User from "../models/User.js";

// Middleware to check if user is authenticated
export const protect = async (req, res, next) => {
  try {
    console.log("=== PROTECT MIDDLEWARE DEBUG ===");
    
    // NEW CLERK API: req.auth is now a function
    const auth = await req.auth();
    
    console.log("auth result:", auth);
    console.log("auth.userId:", auth?.userId);
    
    if (!auth || !auth.userId) {
      console.log("ERROR: No userId in auth");
      return res.status(401).json({ 
        success: false, 
        message: "Not authenticated"
      });
    }

    const userId = auth.userId;
    console.log("Looking for user with id:", userId);
    
    // Find the user in MongoDB using Clerk's userId as _id
    let user = await User.findById(userId);
    console.log("User found in DB:", !!user);
    
    // If user doesn't exist, create them automatically on first login
    if (!user) {
      console.log("User not found, creating new user...");
      try {
        // Get email from Clerk's user object
        const clerkUser = auth.user || {};
        const email = clerkUser.primaryEmailAddress?.emailAddress || `user_${userId}@temp.com`;
        const name = clerkUser.fullName || clerkUser.firstName || "User";
        
        console.log("Creating user with email:", email, "name:", name);
        
        user = new User({ 
          _id: userId,
          email: email,
          name: name
        });
        await user.save();
        console.log("New user created successfully:", userId);
      } catch (saveError) {
        console.error("Error creating user:", saveError.message);
        return res.status(500).json({ 
          success: false, 
          message: "Error creating user profile",
          error: saveError.message
        });
      }
    }
    
    req.user = user;
    console.log("Authentication successful");
    next();
  } catch (error) {
    console.error("Auth middleware ERROR:", error.message);
    res.status(500).json({ 
      success: false, 
      message: error.message
    });
  }
};