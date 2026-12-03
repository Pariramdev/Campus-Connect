import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../AuthContext';
import { AlertIcon, LockIcon } from '../components/Icons';

export default function Login() {
    const { login } = useAuth();
    const navigate = useNavigate();

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [saving, setSaving] = useState(false);

    async function handleSubmit(e) {
        e.preventDefault();
        setError('');
        setSaving(true);

        try {
            await login(email, password);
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
                        <LockIcon className="icon" />
                    </span>
                    <h1>Welcome back</h1>
                    <p className="muted">
                        Sign in to manage your RSVPs and campus activities.
                    </p>
                </header>

                <form className="form" onSubmit={handleSubmit}>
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
                            autoComplete="current-password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                        />
                    </label>

                    {error && (
                        <p role="alert" className="notice notice-inline">
                            <AlertIcon className="icon icon-sm" />
                            {error}
                        </p>
                    )}

                    <button type="submit" disabled={saving} className="button-block">
                        {saving ? 'Logging in...' : 'Login'}
                    </button>

                    <p className="form-footer">
                        New here?{' '}
                        <Link to="/register">Create an account</Link>
                    </p>
                </form>
            </div>
        </main>
    );
}
