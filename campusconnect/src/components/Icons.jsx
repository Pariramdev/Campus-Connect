/* Small inline SVG icon set. No external icon dependency is needed. */

function Icon({ children, className = 'icon' }) {
    return (
        <svg
            className={className}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            focusable="false"
        >
            {children}
        </svg>
    );
}

export function CalendarIcon(props) {
    return (
        <Icon {...props}>
            <rect x="3" y="5" width="18" height="16" rx="2" />
            <path d="M8 3v4M16 3v4M3 10h18" />
        </Icon>
    );
}

export function UsersIcon(props) {
    return (
        <Icon {...props}>
            <path d="M16 20v-1.5a3.5 3.5 0 0 0-3.5-3.5h-5A3.5 3.5 0 0 0 4 18.5V20" />
            <circle cx="10" cy="8" r="3.2" />
            <path d="M20 20v-1.5a3.5 3.5 0 0 0-2.6-3.4M16 5.2a3.2 3.2 0 0 1 0 5.6" />
        </Icon>
    );
}

export function TicketIcon(props) {
    return (
        <Icon {...props}>
            <path d="M4 7h16v3a2 2 0 0 0 0 4v3H4v-3a2 2 0 0 0 0-4V7Z" />
            <path d="M13 7v10" strokeDasharray="2 2" />
        </Icon>
    );
}

export function SearchIcon(props) {
    return (
        <Icon {...props}>
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3.5-3.5" />
        </Icon>
    );
}

export function SparkIcon(props) {
    return (
        <Icon {...props}>
            <path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3Z" />
            <path d="M19 16l.7 2.3L22 19l-2.3.7L19 22l-.7-2.3L16 19l2.3-.7L19 16Z" />
        </Icon>
    );
}

export function ShieldIcon(props) {
    return (
        <Icon {...props}>
            <path d="M12 3l7 3v5c0 4.5-3 8-7 10-4-2-7-5.5-7-10V6l7-3Z" />
            <path d="m9 12 2 2 4-4" />
        </Icon>
    );
}

export function ChartIcon(props) {
    return (
        <Icon {...props}>
            <path d="M4 20V10M10 20V4M16 20v-7M22 20H2" />
        </Icon>
    );
}

export function AcademicIcon(props) {
    return (
        <Icon {...props}>
            <path d="m2 9 10-5 10 5-10 5L2 9Z" />
            <path d="M6 11v5c0 1.7 2.7 3 6 3s6-1.3 6-3v-5M22 9v6" />
        </Icon>
    );
}

export function ArrowLeftIcon(props) {
    return (
        <Icon {...props}>
            <path d="M19 12H5m0 0 6-6m-6 6 6 6" />
        </Icon>
    );
}

export function CheckIcon(props) {
    return (
        <Icon {...props}>
            <path d="m5 12 4 4L19 6" />
        </Icon>
    );
}

export function AlertIcon(props) {
    return (
        <Icon {...props}>
            <path d="M12 4 2.8 20h18.4L12 4Z" />
            <path d="M12 10v4M12 17h.01" />
        </Icon>
    );
}

export function InfoIcon(props) {
    return (
        <Icon {...props}>
            <circle cx="12" cy="12" r="9" />
            <path d="M12 11v5M12 8h.01" />
        </Icon>
    );
}

export function MailIcon(props) {
    return (
        <Icon {...props}>
            <rect x="3" y="5" width="18" height="14" rx="2" />
            <path d="m4 7 8 6 8-6" />
        </Icon>
    );
}

export function LockIcon(props) {
    return (
        <Icon {...props}>
            <rect x="5" y="10" width="14" height="11" rx="2" />
            <path d="M8 10V7a4 4 0 0 1 8 0v3M12 14v3" />
        </Icon>
    );
}
