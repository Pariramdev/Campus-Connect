import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { getEvent, deleteEvent } from '../api';
import { useAuth } from '../AuthContext';
import {
    AlertIcon,
    ArrowLeftIcon,
    TicketIcon
} from '../components/Icons';

export default function EventDetails() {
    const { id } = useParams();
    const navigate = useNavigate();
    const { user } = useAuth();

    const [event, setEvent] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        setLoading(true);
        setError('');

        getEvent(id)
            .then((data) => setEvent(data))
            .catch((err) => setError(err.message))
            .finally(() => setLoading(false));
    }, [id]);

    async function handleDelete() {
        try {
            await deleteEvent(id);
            navigate('/');
        } catch (err) {
            setError(err.message);
        }
    }

    if (loading) {
        return (
            <main className="container">
                <section className="state-panel">
                    <span className="spinner" />
                    <h2>Loading event</h2>
                    <p className="muted">Fetching the event details.</p>
                </section>
            </main>
        );
    }

    if (error) {
        return (
            <main className="container">
                <section className="state-panel error" role="alert">
                    <AlertIcon className="icon" />
                    <h2>Unable to show this event</h2>
                    <p className="muted">{error}</p>
                    <Link to="/" className="button button-sm">
                        Back to events
                    </Link>
                </section>
            </main>
        );
    }

    const seatsLeft = event.seats - event.registered;
    const isFull = seatsLeft <= 0;
    const percentFull = event.seats > 0
        ? Math.min(100, Math.round((event.registered / event.seats) * 100))
        : 100;

    return (
        <main className="container">
            <Link to="/" className="back-link">
                <ArrowLeftIcon className="icon icon-sm" />
                Back to events
            </Link>

            <article className="card details">
                <div className="details-top">
                    <span className="badge">{event.category}</span>
                    <span className="badge badge-neutral">
                        {seatsLeft > 0 ? 'Registration open' : 'Sold out'}
                    </span>
                </div>

                <h1>{event.title}</h1>
                <p className="muted">
                    Organised by {event.club}
                </p>

                <div className="detail-list">
                    <div className="detail-item">
                        <span>Organiser</span>
                        <strong>{event.club}</strong>
                    </div>
                    <div className="detail-item">
                        <span>Event date</span>
                        <strong>{event.date}</strong>
                    </div>
                    <div className="detail-item">
                        <span>Category</span>
                        <strong>{event.category}</strong>
                    </div>
                    <div className="detail-item">
                        <span>Seats</span>
                        <strong>
                            {event.registered} of {event.seats} taken
                        </strong>
                    </div>
                </div>

                <div className="bar-label">
                    <span>Seats filled</span>
                    <span>{percentFull}%</span>
                </div>
                <div
                    className="bar"
                    role="progressbar"
                    aria-label="Seats filled"
                    aria-valuemin={0}
                    aria-valuemax={event.seats}
                    aria-valuenow={event.registered}
                >
                    <div
                        className={`bar-fill${isFull ? ' low' : ''}`}
                        style={{ width: `${percentFull}%` }}
                    />
                </div>

                <p className={`seat-info${isFull ? ' full' : ''}`}>
                    <TicketIcon className="icon" />
                    {seatsLeft > 0
                        ? `${seatsLeft} seats still available`
                        : 'All seats have been taken'}
                </p>

                <div className="details-actions">
                    {user && user.role === 'admin' && (
                        <button
                            className="button-danger"
                            onClick={handleDelete}
                        >
                            Delete event
                        </button>
                    )}
                    <Link to="/" className="button button-secondary button-sm">
                        Browse all events
                    </Link>
                </div>
            </article>
        </main>
    );
}
