import mongoose from "mongoose";

const hotelCacheSchema = new mongoose.Schema({
  district: { 
    type: String, 
    required: true, 
    unique: true,
    lowercase: true,
    trim: true
  },
  hotels: { 
    type: Array, 
    required: true,
    default: []
  },
  lastUpdated: { 
    type: Date, 
    default: Date.now,
    index: true
  },
  expiresAt: {
    type: Date,
    default: () => new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days from now
    index: { expireAfterSeconds: 0 } // TTL index - auto-delete expired docs
  }
});

// Compound index for faster queries
hotelCacheSchema.index({ district: 1, lastUpdated: -1 });

export default mongoose.model("HotelCache", hotelCacheSchema);