import { Link } from 'react-router-dom';
import { CalendarIcon, TicketIcon, UsersIcon } from './Icons';

const monthNames = [
    'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
    'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'
];

function dateParts(value) {
    const [year, month, day] = String(value || '').split('-');

    if (!year || !month || !day) {
        return { month: '—', day: '–' };
    }

    return {
        month: monthNames[Number(month) - 1] || month,
        day: String(Number(day))
    };
}

export default function EventCard({ event, isRegistered, onToggle }) {
    const seatsLeft = event.seats - event.registered;
    const isFull = seatsLeft <= 0;
    const percentFull = event.seats > 0
        ? Math.min(100, Math.round((event.registered / event.seats) * 100))
        : 100;
    const { month, day } = dateParts(event.date);

    return (
        <article className="card event-card">
            <div className="event-card-top">
                <span className="badge">{event.category}</span>

                <div className="date-tile" aria-hidden="true">
                    <span className="month">{month}</span>
                    <span className="day">{day}</span>
                </div>
            </div>

            <h3>
                <Link to={`/events/${event.id}`}>
                    {event.title}
                </Link>
            </h3>

            <div className="event-meta">
                <span className="event-meta-row">
                    <UsersIcon className="icon icon-sm" />
                    {event.club}
                </span>
                <span className="event-meta-row">
                    <CalendarIcon className="icon icon-sm" />
                    {event.date}
                </span>
            </div>

            <div
                className={`seat-fill${isFull ? ' full' : ''}`}
                role="progressbar"
                aria-label={`Seats taken for ${event.title}`}
                aria-valuemin={0}
                aria-valuemax={event.seats}
                aria-valuenow={event.registered}
            >
                <span style={{ width: `${percentFull}%` }} />
            </div>

            <p className={`seat-info${isFull ? ' full' : ''}`}>
                <TicketIcon className="icon" />
                {seatsLeft > 0 ? `${seatsLeft} seats left` : 'Sold out'}
            </p>

            {onToggle ? (
                <button
                    className={isRegistered ? 'button-success' : undefined}
                    onClick={() => onToggle(event.id)}
                    disabled={isFull && !isRegistered}
                >
                    {isRegistered ? 'Cancel RSVP' : 'RSVP'}
                </button>
            ) : (
                <Link to="/login" className="button button-secondary">
                    Login to RSVP
                </Link>
            )}
        </article>
    );
}
