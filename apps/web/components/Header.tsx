import Link from 'next/link';

export default function Header() {
  return (
    <header className="bg-brand-primary text-white shadow-md">
      <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
        <Link href="/" className="text-xl md:text-2xl font-bold flex items-center gap-2">
          <span>🍽️</span>
          Ochel Food Hub
        </Link>
        
        <nav className="hidden md:flex items-center space-x-6">
          <form className="flex items-center bg-white/10 rounded-lg px-3 py-1">
            <input
              type="text"
              placeholder="Search stores or food..."
              className="bg-transparent text-white placeholder-white/60 outline-none w-48"
            />
            <span className="text-white/60">🔍</span>
          </form>
        </nav>

        <div className="flex items-center space-x-4">
          <Link
            href="/menu"
            className="hidden md:block hover:underline hover:underline-offset-4 transition-all"
          >
            Menu
          </Link>
          <Link
            href="/cart"
            className="hover:underline hover:underline-offset-4 transition-all"
          >
            🛒 Cart
          </Link>
          <Link
            href="/login"
            className="px-3 py-1 bg-white/20 hover:bg-white/30 rounded transition-colors"
          >
            Login
          </Link>
        </div>
      </div>
    </header>
  );
}
