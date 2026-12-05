export function Logo({ className = "size-8" }: { className?: string }) {
    return (
        <svg viewBox="0 0 32 32" className={className} aria-hidden>
            <rect width="32" height="32" rx="7" fill="oklch(0.33 0.055 245)" />
            <path
                d="M9 11.5A2.5 2.5 0 0 1 11.5 9h9a2.5 2.5 0 0 1 2.5 2.5v6a2.5 2.5 0 0 1-2.5 2.5H15l-4 3.5V20h-.5A1.5 1.5 0 0 1 9 18.5z"
                fill="none"
                stroke="oklch(0.82 0.1 205)"
                strokeWidth="2"
                strokeLinejoin="round"
            />
            <circle cx="13.2" cy="14.5" r="1.1" fill="oklch(0.82 0.1 205)" />
            <circle cx="16" cy="14.5" r="1.1" fill="oklch(0.82 0.1 205)" />
            <circle cx="18.8" cy="14.5" r="1.1" fill="oklch(0.82 0.1 205)" />
        </svg>
    );
}
