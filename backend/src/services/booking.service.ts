import mongoose from "mongoose";
import Event from "../models/event.model";
import Booking from "../models/booking.model";

class BookingService {
  async createBooking(userId: string, eventId: string, tickets: number) {
    const session = await mongoose.startSession();

    let createdBooking: any;

    try {
      await session.withTransaction(async () => {
        const event = await Event.findOneAndUpdate(
          {
            _id: eventId,
            seatsAvailable: { $gte: tickets },
          },
          {
            $inc: { seatsAvailable: -tickets },
          },
          {
            new: true,
            session,
          },
        );

        if (!event) {
          const existingEvent = await Event.findById(eventId).session(session);

          if (!existingEvent) {
            throw new Error("EVENT_NOT_FOUND");
          }

          throw new Error("INSUFFICIENT_SEATS");
        }

        const totalPrice = event.price * tickets;

        const bookings = await Booking.create(
          [
            {
              user: userId,
              event: eventId,
              tickets,
              totalPrice,
              status: "confirmed",
            },
          ],
          { session },
        );

        createdBooking = bookings[0];
      });

      return createdBooking;
    } finally {
      await session.endSession();
    }
  }

  async getMyBookings(userId: string) {
    return Booking.find({ user: userId })
      .populate("event")
      .sort({ bookedAt: -1 });
  }

  async getBookingById(id: string) {
    return Booking.findById(id).populate("event");
  }

  async cancelBooking(bookingId: string, userId: string, isAdmin: boolean) {
    const session = await mongoose.startSession();

    let cancelledBooking: any;

    try {
      await session.withTransaction(async () => {
        const booking = await Booking.findById(bookingId).session(session);

        if (!booking) {
          throw new Error("BOOKING_NOT_FOUND");
        }

        if (!isAdmin && booking.user.toString() !== userId) {
          throw new Error("FORBIDDEN");
        }

        if (booking.status !== "confirmed") {
          throw new Error("BOOKING_ALREADY_CANCELLED");
        }

        const updatedBooking = await Booking.findOneAndUpdate(
          {
            _id: bookingId,
            status: "confirmed",
          },
          {
            $set: { status: "cancelled" },
          },
          {
            new: true,
            session,
          },
        );

        if (!updatedBooking) {
          throw new Error("BOOKING_ALREADY_CANCELLED");
        }

        const event = await Event.findByIdAndUpdate(
          booking.event,
          {
            $inc: { seatsAvailable: booking.tickets },
          },
          {
            new: true,
            session,
          },
        );

        if (!event) {
          throw new Error("EVENT_NOT_FOUND");
        }

        cancelledBooking = updatedBooking;
      });

      return cancelledBooking;
    } finally {
      await session.endSession();
    }
  }
}

export default new BookingService();
