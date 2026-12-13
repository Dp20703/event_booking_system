import Booking from "../models/booking.model";
import User from "../models/user.model";

const getAllBookings = async () => {
  return await Booking.find()
    .populate("user", "name email")
    .populate("event", "name eventCode venue dateTime")
    .sort({ bookedAt: -1 });
};

const getAllUsers = async () => {
  return await User.find().select("-password").sort({ createdAt: -1 });
};

export default {
  getAllBookings,
  getAllUsers,
};
