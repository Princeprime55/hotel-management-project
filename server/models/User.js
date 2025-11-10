import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  _id: {
    type: String, // Clerk userId is a string
    required: true
  },
  email: {
    type: String,
    required: true,
    unique: true
  },
  name: {
    type: String
  },
  role: {
    type: String,
    enum: ['user', 'hotelOwner'],
    default: 'user'
  },
  recentSearchedCities: [{
    type: String
  }],
  createdAt: {
    type: Date,
    default: Date.now
  }
});

export default mongoose.model('User', userSchema);