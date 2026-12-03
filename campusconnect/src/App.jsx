import { Routes, Route, Link, NavLink } from 'react-router-dom';
import Home from './pages/Home';
import EventDetails from './pages/EventDetails';
import CreateEvent from './pages/CreateEvent';
import Login from './pages/Login';
import Register from './pages/Register';
import Predict from './pages/Predict';
import ProtectedRoute from './components/ProtectedRoute';
import { useAuth } from './AuthContext';

export default function App() {
    const { user, logout } = useAuth();

    return (
        <>
            <header className="nav">
                <Link to="/" className="nav-brand">
                    <span className="brand-mark" aria-hidden="true">CC</span>
                    CampusConnect
                </Link>

                <nav className="nav-links" aria-label="Main navigation">
                    <NavLink to="/" end>Home</NavLink>
                    <NavLink to="/predict">Placement Predictor</NavLink>

                    {user && user.role === 'admin' && (
                        <NavLink to="/create">Create Event</NavLink>
                    )}
                </nav>

                <span className="spacer" />

                {user ? (
                    <>
                        <span className="nav-user">
                            <span className="avatar" aria-hidden="true">
                                {(user.name || '?').charAt(0)}
                            </span>
                            <span className="nav-user-name">{user.name}</span>
                            <span className="nav-role">{user.role}</span>
                        </span>

                        <button
                            className="link-button"
                            onClick={logout}
                        >
                            Logout
                        </button>
                    </>
                ) : (
                    <span className="nav-auth">
                        <Link to="/login" className="button button-secondary button-sm">
                            Login
                        </Link>
                        <Link to="/register" className="button button-sm">
                            Register
                        </Link>
                    </span>
                )}
            </header>

            <Routes>
                <Route path="/" element={<Home />} />

                <Route
                    path="/events/:id"
                    element={<EventDetails />}
                />

                <Route
                    path="/create"
                    element={
                        <ProtectedRoute role="admin">
                            <CreateEvent />
                        </ProtectedRoute>
                    }
                />

                <Route path="/login" element={<Login />} />

                <Route path="/register" element={<Register />} />

                <Route path="/predict" element={<Predict />} />

                <Route
                    path="*"
                    element={
                        <main className="container">
                            <section className="state-panel">
                                <h2>Page not found</h2>
                                <p className="muted">
                                    The page you are looking for does not exist.
                                </p>
                                <Link to="/" className="button button-sm">
                                    Back to events
                                </Link>
                            </section>
                        </main>
                    }
                />
            </Routes>

            <footer className="site-footer">
                CampusConnect · Bringing campus events and opportunities together
            </footer>
        </>
    );
}
