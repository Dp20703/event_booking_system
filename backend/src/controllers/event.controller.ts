import { Request, Response } from "express";
import mongoose from "mongoose";

import eventService from "../services/event.service";
import { string } from "zod";

const validateEventData = (data: any, isUpdate = false) => {
  const requiredFields = [
    "eventCode",
    "name",
    "venue",
    "category",
    "dateTime",
    "price",
    "seatsAvailable",
  ];

  if (!data || typeof data !== "object" || Array.isArray(data)) {
    return false;
  }

  const fields = [
    "eventCode",
    "name",
    "venue",
    "category",
    "dateTime",
    "price",
    "seatsAvailable",
  ];

  if (Object.keys(data).length === 0) {
    return false;
  }

  if (Object.keys(data).some((key) => !fields.includes(key))) {
    return false;
  }

  if (!isUpdate && requiredFields.some((key) => data[key] === undefined)) {
    return false;
  }

  for (const key of ["eventCode", "name", "venue", "category"]) {
    if (
      data[key] !== undefined &&
      (typeof data[key] !== "string" || !data[key].trim())
    ) {
      return false;
    }
  }

  if (data.dateTime !== undefined) {
    const date = new Date(data.dateTime);

    if (
      (typeof data.dateTime !== "string" && !(data.dateTime instanceof Date)) ||
      Number.isNaN(date.getTime())
    ) {
      return false;
    }
  }

  if (
    data.price !== undefined &&
    (typeof data.price !== "number" ||
      !Number.isFinite(data.price) ||
      data.price < 0)
  ) {
    return false;
  }

  if (
    data.seatsAvailable !== undefined &&
    (!Number.isInteger(data.seatsAvailable) || data.seatsAvailable < 0)
  ) {
    return false;
  }

  return true;
};

const isValidId = (id: string) => mongoose.isValidObjectId(id);

export const createEvent = async (req: Request, res: Response) => {
  try {
    if (!validateEventData(req.body)) {
      return res.status(400).json({
        message: "Invalid or missing event data",
      });
    }

    const event = await eventService.createEvent(req.body);

    return res.status(201).json({
      message: "Event created successfully",
      event,
    });
  } catch (error: any) {
    if (error.code === 11000) {
      return res.status(409).json({
        message: "Event code already exists",
      });
    }

    if (error.name === "ValidationError" || error.name === "CastError") {
      return res.status(400).json({
        message: "Invalid event data",
      });
    }

    return res.status(500).json({
      message: "Something went wrong",
    });
  }
};

export const getAllEvents = async (_req: Request, res: Response) => {
  try {
    const events = await eventService.getAllEvents();

    return res.status(200).json({
      count: events.length,
      events,
    });
  } catch {
    return res.status(500).json({
      message: "Something went wrong",
    });
  }
};

export const getEventById = async (req: Request, res: Response) => {
  try {
    const eventId = req.params.id;

    if (typeof eventId !== "string" || !isValidId(eventId)) {
      return res.status(400).json({
        message: "Invalid event ID",
      });
    }

    const event = await eventService.getEventById(eventId);

    if (!event) {
      return res.status(404).json({
        message: "Event not found",
      });
    }

    return res.status(200).json({ event });
  } catch {
    return res.status(500).json({
      message: "Something went wrong",
    });
  }
};

export const updateEvent = async (req: Request, res: Response) => {
  try {
    const eventId = req.params.id;

    if (typeof eventId !== "string" || !isValidId(eventId)) {
      return res.status(400).json({
        message: "Invalid event ID",
      });
    }

    const event = await eventService.updateEvent(eventId, req.body);

    if (!event) {
      return res.status(404).json({
        message: "Event not found",
      });
    }

    return res.status(200).json({
      message: "Event updated successfully",
      event,
    });
  } catch (error: any) {
    if (error.code === 11000) {
      return res.status(409).json({
        message: "Event code already exists",
      });
    }

    if (error.name === "ValidationError" || error.name === "CastError") {
      return res.status(400).json({
        message: "Invalid event data",
      });
    }

    return res.status(500).json({
      message: "Something went wrong",
    });
  }
};

export const deleteEvent = async (req: Request, res: Response) => {
  try {
    const eventId = req.params.id;

    if (typeof eventId !== "string" || !isValidId(eventId)) {
      return res.status(400).json({
        message: "Invalid event ID",
      });
    }

    const event = await eventService.deleteEvent(eventId);

    if (!event) {
      return res.status(404).json({
        message: "Event not found",
      });
    }

    return res.status(200).json({
      message: "Event deleted successfully",
    });
  } catch {
    return res.status(500).json({
      message: "Something went wrong",
    });
  }
};
