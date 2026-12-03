import { Navigate, Link } from 'react-router-dom';
import { useAuth } from '../AuthContext';
import { AlertIcon, ShieldIcon } from './Icons';

export default function ProtectedRoute({ children, role }) {
    const { user, loading } = useAuth();

    if (loading) {
        return (
            <main className="container">
                <section className="state-panel">
                    <span className="spinner" />
                    <h2>Checking your session</h2>
                    <p className="muted">This will only take a moment.</p>
                </section>
            </main>
        );
    }

    if (!user) {
        return <Navigate to="/login" replace />;
    }

    if (role && user.role !== role) {
        return (
            <main className="container">
                <section className="state-panel error">
                    <AlertIcon className="icon" />
                    <h2>Access restricted</h2>
                    <p className="muted">
                        You do not have permission to view this page.
                    </p>
                    <Link to="/" className="button button-sm">
                        Back to events
                    </Link>
                </section>
            </main>
        );
    }

    return children;
}
