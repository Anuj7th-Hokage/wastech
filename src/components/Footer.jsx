import { useState } from 'react';

export default function Footer() {
  const [year] = useState(() => new Date().getFullYear());
  return (
    <footer className="app-footer">© {year} Ordinet Solutions</footer>
  );
}
