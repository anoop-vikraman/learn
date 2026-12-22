import { useState } from 'react';
import { useDebounce } from '../hooks/useDebounce';

interface User {
    id: number;
    name: string;
    role: string;
}

const USERS: User[] = [
    { id: 1, name: 'Asha Menon', role: 'Frontend' },
    { id: 2, name: 'Ravi Kumar', role: 'Backend' },
    { id: 3, name: 'Meera Nair', role: 'QA' },
    { id: 4, name: 'Arjun Das', role: 'Frontend' },
    { id: 5, name: 'Fathima Rahim', role: 'DevOps' },
    { id: 6, name: 'Kiran Joseph', role: 'Design' },
    { id: 7, name: 'Nikhil Varma', role: 'Backend' },
    { id: 8, name: 'Sneha Pillai', role: 'Frontend' },
];

export default function SearchFilter() {
    const [query, setQuery] = useState('');            // updates on every keystroke (input stays responsive)
    const debouncedQuery = useDebounce(query, 400);    // updates 400ms after typing stops

    const term = debouncedQuery.trim().toLowerCase();
    const results = term
        ? USERS.filter(
              (u) => u.name.toLowerCase().includes(term) || u.role.toLowerCase().includes(term)
          )
        : USERS;

    const isTyping = query !== debouncedQuery;

    return (
        <div style={{ marginTop: 32 }}>
            <h2>Search Users (debounced)</h2>

            <label htmlFor="user-search">Search by name or role </label>
            <input
                id="user-search"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="e.g. asha or frontend"
                autoComplete="off"
            />

            <p aria-live="polite">
                {isTyping ? 'Typing…' : `${results.length} result${results.length === 1 ? '' : 's'}`}
            </p>

            {results.length === 0 ? (
                <p>No users match "{debouncedQuery}"</p>
            ) : (
                <ul>
                    {results.map((u) => (
                        <li key={u.id}>
                            {u.name} · <small>{u.role}</small>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
}
