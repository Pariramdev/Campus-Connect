import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { createEvent } from '../api';
import { AlertIcon, ArrowLeftIcon, CalendarIcon } from '../components/Icons';

const emptyForm = { title: '', club: '', category: 'Tech', date: '', seats: '' };

export default function CreateEvent() {
    const [form, setForm] = useState(emptyForm);
    const [error, setError] = useState('');
    const [saving, setSaving] = useState(false);
    const navigate = useNavigate();

    function handleChange(e) {
        setForm({ ...form, [e.target.name]: e.target.value });
    }

    async function handleSubmit(e) {
        e.preventDefault();
        if (!form.title.trim() || !form.club.trim() || !form.date || Number(form.seats) <= 0) {
            setError('Please fill all fields. Seats must be more than 0.');
            return;
        }
        try {
            setSaving(true);
            setError('');
            await createEvent({ ...form, seats: Number(form.seats), registered: 0 });
            navigate('/');
        } catch (err) {
            setError(err.message);
            setSaving(false);
        }
    }

    return (
        <main className="container">
            <Link to="/" className="back-link">
                <ArrowLeftIcon className="icon icon-sm" />
                Back to events
            </Link>

            <header className="page-head">
                <span className="eyebrow">
                    <CalendarIcon className="icon icon-sm" />
                    Admin
                </span>
                <h1>Create event</h1>
                <p className="muted">
                    Add a new event to the campus calendar for students to discover.
                </p>
            </header>

            <form className="form" onSubmit={handleSubmit}>
                <label>
                    Event title
                    <input
                        name="title"
                        placeholder="e.g. Annual Hackathon"
                        value={form.title}
                        onChange={handleChange}
                    />
                </label>

                <label>
                    Organising club
                    <input
                        name="club"
                        placeholder="e.g. Coding Club"
                        value={form.club}
                        onChange={handleChange}
                    />
                </label>

                <div className="form-grid">
                    <label>
                        Category
                        <select name="category" value={form.category} onChange={handleChange}>
                            <option>Tech</option>
                            <option>Cultural</option>
                            <option>Sports</option>
                        </select>
                    </label>

                    <label>
                        Date
                        <input type="date" name="date" value={form.date} onChange={handleChange} />
                    </label>
                </div>

                <label>
                    Seats
                    <input
                        type="number"
                        name="seats"
                        min="1"
                        placeholder="0"
                        value={form.seats}
                        onChange={handleChange}
                    />
                    <span className="form-hint">Must be greater than 0.</span>
                </label>

                {error && (
                    <p role="alert" className="notice notice-inline">
                        <AlertIcon className="icon icon-sm" />
                        {error}
                    </p>
                )}

                <button type="submit" disabled={saving}>
                    {saving ? 'Saving...' : 'Create event'}
                </button>
            </form>
        </main>
    );
}
