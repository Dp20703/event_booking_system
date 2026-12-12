import mongoose, { Schema, Document } from "mongoose";

export interface IBooking extends Document {
  user: mongoose.Types.ObjectId;
  event: mongoose.Types.ObjectId;
  tickets: number;
  totalPrice: number;
  bookedAt: Date;
  status: "confirmed" | "cancelled";
  createdAt: Date;
  updatedAt: Date;
}

const BookingSchema = new Schema<IBooking>(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: [true, "User reference is required"],
    },

    event: {
      type: Schema.Types.ObjectId,
      ref: "Event",
      required: [true, "Event reference is required"],
    },

    tickets: {
      type: Number,
      required: [true, "Ticket quantity is required"],
      min: [1, "At least one ticket is required"],
      validate: {
        validator: Number.isInteger,
        message: "Tickets must be an integer",
      },
    },

    totalPrice: {
      type: Number,
      required: [true, "Total price is required"],
      min: [0, "Total price cannot be negative"],
    },

    bookedAt: {
      type: Date,
      default: Date.now,
    },

    status: {
      type: String,
      enum: ["confirmed", "cancelled"],
      default: "confirmed",
    },
  },
  {
    timestamps: true,
  },
);

// Useful for retrieving a user's booking history.
BookingSchema.index({
  user: 1,
  bookedAt: -1,
});

const Booking = mongoose.model<IBooking>("Booking", BookingSchema);

export default Booking;
