import Hotel from "../models/Hotel.js";
import Room from "../models/Room.js";
import { v2 as cloudinary } from "cloudinary";

// API to create a new room for a hotel
// POST /api/rooms
export const createRoom = async (req, res) => {
  try {
    const { roomType, pricePerNight, amenities } = req.body;

    const hotel = await Hotel.findOne({ owner: req.auth.userId });

    if (!hotel) return res.json({ success: false, message: "No Hotel found" });

    // upload images to cloudinary
    const uploadImages = req.files.map(async (file) => {
      const response = await cloudinary.uploader.upload(file.path);
      return response.secure_url;
    });

    // Wait for all uploads to complete
    const images = await Promise.all(uploadImages);

    await Room.create({
      hotel: hotel._id,
      roomType,
      pricePerNight: +pricePerNight,
      amenities: JSON.parse(amenities),
      images,
      isAvailable: true
    });

    res.json({ success: true, message: "Room created successfully" });
  } catch (error) {
    res.json({ success: false, message: error.message });
  }
};

// API to get all rooms
// GET /api/rooms
export const getRooms = async (req, res) => {
  try {
    const rooms = await Room.find({ isAvailable: true })
      .populate({
        path: 'hotel',
        populate: {
          path: 'owner', 
          select: 'image',
        },
      }).sort({ createdAt: -1 });
    res.json({ success: true, rooms });
  } catch (error) {
    res.json({ success: false, message: error.message });
  }
};

// API to get all rooms for a specific hotel owner
// GET /api/rooms/owner
export const getOwnerRooms = async (req, res) => {
  try {
    const hotelData = await Hotel.findOne({ owner: req.auth.userId });
    
    if (!hotelData) {
      return res.json({ success: false, message: "No hotel found for this owner" });
    }

    const rooms = await Room.find({ hotel: hotelData._id.toString() }).populate("hotel");
    
    console.log("Rooms fetched:", rooms);
    console.log("First room isAvailable:", rooms[0]?.isAvailable);
    
    res.json({ success: true, rooms });
  } catch (error) {
    console.error("Error fetching owner rooms:", error);
    res.json({ success: false, message: error.message });
  }
};

// API to toggle availability of a room
// POST /api/rooms/toggle-availability
export const toggleRoomAvailability = async (req, res) => {
  try {
    // Fix: Changed roomId to roomID to match frontend
    const { roomID } = req.body;
    
    if (!roomID) {
      return res.json({ success: false, message: "Room ID is required" });
    }

    const roomData = await Room.findById(roomID);
    
    if (!roomData) {
      return res.json({ success: false, message: "Room not found" });
    }

    roomData.isAvailable = !roomData.isAvailable;
    await roomData.save();
    
    res.json({ 
      success: true, 
      message: `Room ${roomData.isAvailable ? 'is now available' : 'is now unavailable'}`,
      isAvailable: roomData.isAvailable
    });
  } catch (error) {
    console.error("Error toggling room availability:", error);
    res.json({ success: false, message: error.message });
  }
};