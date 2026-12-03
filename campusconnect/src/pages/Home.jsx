import { useState, useEffect } from 'react';
import {
    getEvents,
    getMyRsvps,
    rsvpEvent,
    cancelRsvp
} from '../api';
import { useAuth } from '../AuthContext';
import EventCard from '../components/EventCard';
import StatCard from '../components/StatCard';
import {
    AlertIcon,
    CheckIcon,
    SearchIcon,
    TicketIcon,
    UsersIcon
} from '../components/Icons';

const categories = ['All', 'Tech', 'Cultural', 'Sports'];

export default function Home() {
    const { user } = useAuth();

    const [events, setEvents] = useState([]);
    const [myIds, setMyIds] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [search, setSearch] = useState('');
    const [category, setCategory] = useState('All');

    async function loadData() {
        try {
            const eventList = await getEvents();
            setEvents(eventList);

            if (user) {
                const mine = await getMyRsvps();
                setMyIds(mine.map((e) => e.id));
            } else {
                setMyIds([]);
            }

            setError('');
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        loadData();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [user]);

    async function toggleRegister(id) {
        try {
            if (myIds.includes(id)) {
                await cancelRsvp(id);
            } else {
                await rsvpEvent(id);
            }

            await loadData();
        } catch (err) {
            alert(err.message);
        }
    }

    const filtered = events.filter(
        (e) =>
            e.title.toLowerCase().includes(search.toLowerCase()) &&
            (category === 'All' || e.category === category)
    );

    if (loading) {
        return (
            <main className="container">
                <section className="state-panel">
                    <span className="spinner" />
                    <h2>Loading events</h2>
                    <p className="muted">Getting the latest campus schedule.</p>
                </section>
            </main>
        );
    }

    if (error) {
        return (
            <main className="container">
                <section className="state-panel error" role="alert">
                    <AlertIcon className="icon" />
                    <h2>Could not load events</h2>
                    <p className="muted">{error}</p>
                    <button className="button-sm" onClick={loadData}>
                        Try again
                    </button>
                </section>
            </main>
        );
    }

    return (
        <main className="container">
            <header className="page-head">
                <span className="eyebrow">
                    <UsersIcon className="icon icon-sm" />
                    Campus hub
                </span>
                <h1>Explore campus events</h1>
                <p className="muted">
                    Discover what is happening on campus and save your seat in a few clicks.
                </p>
            </header>

            <section className="stats" aria-label="Event summary">
                <StatCard
                    label="Total events"
                    value={events.length}
                    icon={<TicketIcon />}
                />

                <StatCard
                    label="Showing"
                    value={filtered.length}
                    icon={<SearchIcon />}
                />

                <StatCard
                    label="My RSVPs"
                    value={myIds.length}
                    icon={<CheckIcon />}
                />
            </section>

            <section className="controls" aria-label="Filter events">
                <div className="search-field">
                    <SearchIcon className="icon" />
                    <input
                        type="text"
                        placeholder="Search events..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        aria-label="Search events"
                    />
                </div>

                <div className="chips">
                    {categories.map((c) => (
                        <button
                            key={c}
                            type="button"
                            className={
                                c === category
                                    ? 'chip active'
                                    : 'chip'
                            }
                            onClick={() => setCategory(c)}
                        >
                            {c}
                        </button>
                    ))}
                </div>
            </section>

            <div className="section-title">
                <h2>Upcoming events</h2>
                <span className="muted">
                    {filtered.length} {filtered.length === 1 ? 'event' : 'events'}
                </span>
            </div>

            {filtered.length === 0 ? (
                <section className="state-panel">
                    <SearchIcon className="icon" />
                    <h2>No events found</h2>
                    <p className="muted">
                        Try a different search or category to see more events.
                    </p>
                    <button
                        className="button-sm"
                        onClick={() => {
                            setSearch('');
                            setCategory('All');
                        }}
                    >
                        Clear filters
                    </button>
                </section>
            ) : (
                <section className="grid">
                    {filtered.map((e) => (
                        <EventCard
                            key={e.id}
                            event={e}
                            isRegistered={myIds.includes(e.id)}
                            onToggle={
                                user ? toggleRegister : null
                            }
                        />
                    ))}
                </section>
            )}
        </main>
    );
}
