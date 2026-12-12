import { Request, Response } from "express";
import mongoose from "mongoose";
import bookingService from "../services/booking.service";

const isValidId = (id: string) => mongoose.isValidObjectId(id);

export const createBooking = async (req: Request, res: Response) => {
  try {
    const { eventId, tickets } = req.body;

    if (
      typeof eventId !== "string" ||
      !isValidId(eventId) ||
      !Number.isInteger(tickets) ||
      tickets <= 0
    ) {
      return res.status(400).json({
        message:
          "Valid event ID and positive integer ticket quantity are required",
      });
    }

    const booking = await bookingService.createBooking(
      req.user!.id,
      eventId,
      tickets,
    );

    return res.status(201).json({
      message: "Booking successful",
      booking,
    });
  } catch (error: any) {
    if (error.message === "EVENT_NOT_FOUND") {
      return res.status(404).json({
        message: "Event not found",
      });
    }

    if (error.message === "INSUFFICIENT_SEATS") {
      return res.status(409).json({
        message: "Not enough seats available",
      });
    }

    console.error("Create booking error:", error);

    return res.status(500).json({
      message: "Something went wrong",
    });
  }
};

export const getMyBookings = async (req: Request, res: Response) => {
  try {
    const bookings = await bookingService.getMyBookings(req.user!.id);

    return res.status(200).json({
      count: bookings.length,
      bookings,
    });
  } catch {
    return res.status(500).json({
      message: "Something went wrong",
    });
  }
};

export const getBookingById = async (req: Request, res: Response) => {
  try {
    const bookingId = req.params.id;

    if (typeof bookingId !== "string" || !isValidId(bookingId)) {
      return res.status(400).json({
        message: "Invalid booking ID",
      });
    }

    const booking = await bookingService.getBookingById(bookingId);

    if (!booking) {
      return res.status(404).json({
        message: "Booking not found",
      });
    }

    const isOwner = booking.user.toString() === req.user!.id;

    const isAdmin = req.user!.role === "admin";

    if (!isOwner && !isAdmin) {
      return res.status(403).json({
        message: "You cannot access this booking",
      });
    }

    return res.status(200).json({ booking });
  } catch {
    return res.status(500).json({
      message: "Something went wrong",
    });
  }
};

export const cancelBooking = async (req: Request, res: Response) => {
  try {
    const bookingId = req.params.id;

    if (typeof bookingId !== "string" || !isValidId(bookingId)) {
      return res.status(400).json({
        message: "Invalid booking ID",
      });
    }

    const booking = await bookingService.cancelBooking(
      bookingId,
      req.user!.id,
      req.user!.role === "admin",
    );

    return res.status(200).json({
      message: "Booking cancelled successfully",
      booking,
    });
  } catch (error: any) {
    if (error.message === "BOOKING_NOT_FOUND") {
      return res.status(404).json({
        message: "Booking not found",
      });
    }

    if (error.message === "FORBIDDEN") {
      return res.status(403).json({
        message: "You cannot cancel this booking",
      });
    }

    if (error.message === "BOOKING_ALREADY_CANCELLED") {
      return res.status(409).json({
        message: "Booking is already cancelled",
      });
    }

    if (error.message === "EVENT_NOT_FOUND") {
      return res.status(404).json({
        message: "Associated event not found",
      });
    }

    console.error("Cancel booking error:", error);

    return res.status(500).json({
      message: "Something went wrong",
    });
  }
};
