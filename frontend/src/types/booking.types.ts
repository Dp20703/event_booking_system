export interface CreateBookingInput {
  eventId: string;
  tickets: number;
}

export interface BookingResponse {
  message: string;
  booking: {
    _id: string;
    event: string;
    tickets: number;
    totalPrice: number;
    status: string;
  };
}
