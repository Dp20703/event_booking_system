import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle2, Minus, Plus, Ticket } from "lucide-react";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import api from "../../services/api";
import type { User } from "../../types/auth.types";
import type { IEvent } from "../../types/event.types";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "../ui/dialog";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Label } from "../ui/label";

const schema = z.object({
  tickets: z.number().int().min(1, "Choose at least one ticket"),
});

type FormValues = z.infer<typeof schema>;

interface Props {
  event: IEvent | null;
  user: User;
  onClose: () => void;
  onSuccess: (eventId: string, tickets: number) => void;
}

const money = (value: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(value);

export default function BookingDialog({
  event,
  user,
  onClose,
  onSuccess,
}: Props) {
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [bookingReference, setBookingReference] = useState("");

  const maxTickets = Math.min(event?.seatsAvailable ?? 1, 10);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { tickets: 1 },
  });

  const tickets = watch("tickets") || 1;

  useEffect(() => {
    setSuccess(false);
    setError("");
    setSubmitting(false);
    setBookingReference("");
    setValue("tickets", 1);
  }, [event?._id, setValue]);

  const submitBooking = async (values: FormValues) => {
    if (!event) return;

    if (values.tickets > maxTickets) {
      setError(`You can book a maximum of ${maxTickets} tickets.`);
      return;
    }

    try {
      setSubmitting(true);
      setError("");

      const response = await api.post("/bookings", {
        eventId: event._id,
        tickets: values.tickets,
      });

      setBookingReference(response.data.booking?._id || "Confirmed");
      onSuccess(event._id, values.tickets);
      setSuccess(true);
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
          "Booking failed. Please check availability and try again.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open={!!event} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-md rounded-2xl">
        {success ? (
          <div className="py-8 text-center">
            <CheckCircle2 className="mx-auto mb-4 text-emerald-500" size={64} />
            <DialogTitle className="text-2xl">Booking confirmed!</DialogTitle>
            <DialogDescription className="mt-2">
              Your tickets have been booked successfully.
            </DialogDescription>
            <div className="my-6 rounded-xl bg-slate-100 p-4 text-left text-sm dark:bg-slate-800">
              <p className="font-semibold">{event?.name}</p>
              <p className="mt-2 text-slate-500">Tickets: {tickets}</p>
              <p className="mt-1 text-slate-500">
                Reference: {bookingReference}
              </p>
              <p className="mt-3 font-bold">
                Total: {money((event?.price || 0) * tickets)}
              </p>
            </div>
            <Button className="w-full" onClick={onClose}>
              Done
            </Button>
          </div>
        ) : (
          <>
            <DialogHeader>
              <DialogTitle className="text-xl">Book your tickets</DialogTitle>
              <DialogDescription>
                Review your event and confirm your booking.
              </DialogDescription>
            </DialogHeader>

            {event && (
              <div className="rounded-xl bg-violet-50 p-4 dark:bg-violet-950/30">
                <p className="font-bold text-slate-900 dark:text-white">
                  {event.name}
                </p>
                <p className="mt-1 text-sm text-slate-500">{event.venue}</p>
                <p className="mt-2 text-sm font-semibold text-violet-700 dark:text-violet-300">
                  {money(event.price)} per ticket
                </p>
              </div>
            )}

            <form onSubmit={handleSubmit(submitBooking)} className="space-y-4">
              <div>
                <Label>Full name</Label>
                <Input value={user.name} readOnly className="mt-2" />
              </div>

              <div>
                <Label>Email address</Label>
                <Input value={user.email} readOnly className="mt-2" />
              </div>

              <div>
                <Label htmlFor="tickets">Number of tickets</Label>
                <div className="mt-2 flex items-center gap-3">
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    aria-label="Decrease tickets"
                    disabled={tickets <= 1}
                    onClick={() =>
                      setValue("tickets", Math.max(1, tickets - 1), {
                        shouldValidate: true,
                      })
                    }
                  >
                    <Minus size={16} />
                  </Button>

                  <Input
                    id="tickets"
                    type="number"
                    className="text-center"
                    {...register("tickets", { valueAsNumber: true })}
                  />

                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    aria-label="Increase tickets"
                    disabled={tickets >= maxTickets}
                    onClick={() =>
                      setValue("tickets", Math.min(maxTickets, tickets + 1), {
                        shouldValidate: true,
                      })
                    }
                  >
                    <Plus size={16} />
                  </Button>
                </div>

                <p className="mt-1 text-xs text-slate-500">
                  Maximum {maxTickets} tickets per booking.
                </p>

                {errors.tickets && (
                  <p className="mt-1 text-sm text-red-600">
                    {errors.tickets.message}
                  </p>
                )}
              </div>

              <div className="flex items-center justify-between rounded-xl bg-slate-100 p-4 dark:bg-slate-800">
                <span className="text-sm text-slate-500">Total price</span>
                <strong className="text-xl">
                  {money((event?.price || 0) * tickets)}
                </strong>
              </div>

              {error && (
                <p
                  role="alert"
                  className="rounded-lg bg-red-50 p-3 text-sm text-red-700 dark:bg-red-950/40 dark:text-red-300"
                >
                  {error}
                </p>
              )}

              <Button
                type="submit"
                disabled={submitting || !event || maxTickets < 1}
                className="w-full bg-violet-600 hover:bg-violet-700"
              >
                <Ticket size={16} className="mr-2" />
                {submitting ? "Confirming..." : "Confirm Booking"}
              </Button>
            </form>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
