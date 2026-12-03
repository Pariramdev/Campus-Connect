export default function StatCard({ label, value, icon }) {
    return (
        <div className="stat">
            {icon && (
                <span className="stat-icon" aria-hidden="true">
                    {icon}
                </span>
            )}
            <div>
                <h2>{value}</h2>
                <p>{label}</p>
            </div>
        </div>
    );
}
