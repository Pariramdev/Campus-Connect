import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../AuthContext';
import { AlertIcon, UsersIcon } from '../components/Icons';

export default function Register() {
    const { register } = useAuth();
    const navigate = useNavigate();

    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [saving, setSaving] = useState(false);

    async function handleSubmit(e) {
        e.preventDefault();
        setError('');
        setSaving(true);

        try {
            await register(name, email, password);
            navigate('/');
        } catch (err) {
            setError(err.message);
            setSaving(false);
        }
    }

    return (
        <main className="auth-layout">
            <div className="auth-card">
                <header className="page-head">
                    <span className="auth-icon" aria-hidden="true">
                        <UsersIcon className="icon" />
                    </span>
                    <h1>Create your account</h1>
                    <p className="muted">
                        Join CampusConnect to RSVP for events in seconds.
                    </p>
                </header>

                <form className="form" onSubmit={handleSubmit}>
                    <label>
                        Full name
                        <input
                            autoComplete="name"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                        />
                    </label>

                    <label>
                        Email
                        <input
                            type="email"
                            autoComplete="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                        />
                    </label>

                    <label>
                        Password
                        <input
                            type="password"
                            autoComplete="new-password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                        />
                        <span className="form-hint">At least 8 characters.</span>
                    </label>

                    {error && (
                        <p role="alert" className="notice notice-inline">
                            <AlertIcon className="icon icon-sm" />
                            {error}
                        </p>
                    )}

                    <button type="submit" disabled={saving} className="button-block">
                        {saving ? 'Creating...' : 'Register'}
                    </button>

                    <p className="form-footer">
                        Already have an account?{' '}
                        <Link to="/login">Login</Link>
                    </p>
                </form>
            </div>
        </main>
    );
}
