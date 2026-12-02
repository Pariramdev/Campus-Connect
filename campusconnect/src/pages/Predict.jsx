import { useState } from 'react';

const ML_URL = (import.meta.env.VITE_ML_URL || 'http://localhost:8000').replace(/\/$/, '');
const initialForm = { cgpa: '8.2', internships: '2', projects: '4', coding_score: '75' };
const fields = [
    { name: 'cgpa', label: 'CGPA (0 to 10)', max: 10, step: '0.1' },
    { name: 'internships', label: 'Internships (whole number, 0 to 10)', max: 10, step: '1' },
    { name: 'projects', label: 'Projects (whole number, 0 to 20)', max: 20, step: '1' },
    { name: 'coding_score', label: 'Coding score (0 to 100)', max: 100, step: '0.1' },
];

function readError(data) {
    if (Array.isArray(data.detail)) {
        return data.detail.map((detail) => `${detail.loc.at(-1)}: ${detail.msg}`).join(' | ');
    }
    return typeof data.detail === 'string' ? data.detail : 'Prediction failed. Please try again.';
}

export default function Predict() {
    const [form, setForm] = useState(initialForm);
    const [result, setResult] = useState(null);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    function handleChange(event) {
        setForm({ ...form, [event.target.name]: event.target.value });
        setResult(null);
        setError('');
    }

    async function handleSubmit(event) {
        event.preventDefault();
        setError('');
        setResult(null);
        if (Object.values(form).some((value) => value.trim() === '')) {
            setError('Please fill every field');
            return;
        }
        setLoading(true);
        try {
            const response = await fetch(`${ML_URL}/predict`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(Object.fromEntries(
                    Object.entries(form).map(([name, value]) => [name, Number(value)])
                )),
                signal: AbortSignal.timeout(15000),
            });
            const data = await response.json();
            if (!response.ok) throw new Error(readError(data));
            setResult(data);
        } catch (err) {
            setError(err.name === 'TimeoutError'
                ? 'The prediction took too long. Please try again.'
                : err instanceof TypeError
                    ? 'Could not reach the ML service. Please try again shortly.'
                    : err.message);
        } finally {
            setLoading(false);
        }
    }

    const percent = result ? Math.round(result.placed_probability * 100) : 0;
    return (
        <main className="container">
            <h1>Placement Predictor</h1>
            <p className="muted">
                Demo only. The model is trained on made-up data. Never use a model like this
                to make real decisions about people.
            </p>
            <form className="form" onSubmit={handleSubmit} noValidate aria-busy={loading}>
                {fields.map(({ name, label, max, step }) => (
                    <label key={name}>
                        {label}
                        <input type="number" name={name} min="0" max={max} step={step}
                            value={form[name]} onChange={handleChange} disabled={loading} required />
                    </label>
                ))}
                <button type="submit" disabled={loading}>
                    {loading ? 'Predicting...' : 'Predict'}
                </button>
            </form>
            {error && <p role="alert" className="error">{error}</p>}
            <div aria-live="polite">
                {result && (
                    <article className="card result">
                        <h2>{percent}% chance: {result.label}</h2>
                        <div className="bar" role="progressbar" aria-label="Predicted placement chance"
                            aria-valuemin={0} aria-valuemax={100} aria-valuenow={percent}>
                            <div className="bar-fill" style={{ width: `${percent}%` }} />
                        </div>
                        <p className="muted">Answered by model {result.model_version}</p>
                    </article>
                )}
            </div>
        </main>
    );
}
