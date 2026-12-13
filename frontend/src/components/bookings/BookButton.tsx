import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

function BookButton({ eventId }: { eventId: string }) {
  const { user } = useAuth();
  const navigate = useNavigate();

  const handleBooking = () => {
    if (!user) {
      navigate("/login", {
        state: { from: `/events/${eventId}/book` },
      });
      return;
    }

    navigate(`/events/${eventId}/book`);
  };

  return <button onClick={handleBooking}>Book Tickets</button>;
}

export default BookButton;
