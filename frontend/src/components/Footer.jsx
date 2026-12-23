import { Link } from 'react-router-dom';
import { CATEGORIES } from '../lib/constants';

export default function Footer() {
  return (
    <footer className="mt-20 border-t border-white/10 bg-charcoal-900/60">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-3">
        <div>
          <p className="text-xl font-extrabold">Campus<span className="gradient-text">Kart</span></p>
          <p className="mt-3 max-w-sm text-sm leading-relaxed text-slate-400">
            The student-to-student marketplace. Buy and sell books, cycles, electronics and more — right on your campus, no shipping, no middlemen.
          </p>
        </div>
        <div>
          <h3 className="font-semibold">Categories</h3>
          <ul className="mt-3 grid grid-cols-2 gap-2 text-sm text-slate-400">
            {CATEGORIES.map((c) => (
              <li key={c.value}>
                <Link className="hover:text-cyan-300" to={`/browse?category=${c.value}`}>{c.icon} {c.label}</Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h3 className="font-semibold">Quick links</h3>
          <ul className="mt-3 space-y-2 text-sm text-slate-400">
            <li><Link className="hover:text-cyan-300" to="/browse">Browse listings</Link></li>
            <li><Link className="hover:text-cyan-300" to="/sell">Sell an item</Link></li>
            <li><Link className="hover:text-cyan-300" to="/favorites">My favorites</Link></li>
            <li><Link className="hover:text-cyan-300" to="/chats">My chats</Link></li>
          </ul>
          <p className="mt-4 text-xs text-slate-500">Tip: meet in a public place on campus and check the item before paying.</p>
        </div>
      </div>
      <div className="border-t border-white/5 py-4 text-center text-xs text-slate-500">
        © {new Date().getFullYear()} CampusKart — made for students, by students.
      </div>
    </footer>
  );
}
