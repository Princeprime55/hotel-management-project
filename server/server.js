import express from "express";
import "dotenv/config";
import cors from "cors";
import connectDB from "./configs/db.js";
import { clerkMiddleware } from "@clerk/express";
import clerkWebhooks from "./controllers/clerkWebhooks.js";
import userRouter from "./routes/userRoutes.js";
import hotelRouter from "./routes/hotelRoutes.js";
import connectCloudinary from "./configs/cloudinary.js";
import roomRouter from "./routes/roomRoutes.js";
import bookingRouter from "./routes/bookingRoutes.js";
import travelAdvisorRouter from "./routes/travelAdvisorRoutes.js"; // ✅ Import your new router

// Connect MongoDB & Cloudinary
connectDB();
connectCloudinary();

const app = express();
app.use(cors());
app.use(express.json());
app.use(cors({ origin: "*" }));




// ✅ Clerk Middleware
app.use(clerkMiddleware());

// ✅ Webhook
app.use("/api/clerk", clerkWebhooks);

// ✅ Base Route
app.get("/", (req, res) => res.send("API is working"));

// ✅ Your Routers
app.use("/api/user", userRouter);
app.use("/api/travel-hotels", travelAdvisorRouter); // ✅ Correctly registered
app.use("/api/hotels", hotelRouter);
app.use("/api/rooms", roomRouter);
app.use("/api/booking", bookingRouter);

// ✅ Start Server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server is running on port ${PORT}`));
