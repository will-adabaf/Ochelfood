import Link from 'next/link';

export default function BrandFooter() {
  return (
    <footer className="bg-white border-t border-gray-100 text-gray-700">
      {/* Main footer */}
      <div className="max-w-6xl mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          {/* Brand */}
          <div>
            <h3 className="font-bold text-brand-primary text-lg mb-4">
              🍽️ Ochel Food Hub
            </h3>
            <p className="text-sm text-gray-600 mb-4">
              Food ordering and delivery platform for Ghana.
            </p>
          </div>

          {/* Quick links */}
          <div>
            <h4 className="font-semibold text-brand-primary mb-4">Quick Links</h4>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/" className="text-gray-600 hover:text-brand-primary">
                  Home
                </Link>
              </li>
              <li>
                <Link href="/menu" className="text-gray-600 hover:text-brand-primary">
                  Menu
                </Link>
              </li>
              <li>
                <Link href="/cart" className="text-gray-600 hover:text-brand-primary">
                  Cart
                </Link>
              </li>
              <li>
                <Link href="/login" className="text-gray-600 hover:text-brand-primary">
                  Login
                </Link>
              </li>
            </ul>
          </div>

          {/* Legal */}
          <div>
            <h4 className="font-semibold text-brand-primary mb-4">Legal</h4>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="#" className="text-gray-600 hover:text-brand-primary">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="#" className="text-gray-600 hover:text-brand-primary">
                  Terms of Service
                </Link>
              </li>
            </ul>
          </div>

          {/* Follow us */}
          <div>
            <h4 className="font-semibold text-brand-primary mb-4">Follow Us</h4>
            <div className="flex gap-3">
              <a href="#" className="text-gray-600 hover:text-brand-primary text-lg">
                📘
              </a>
              <a href="#" className="text-gray-600 hover:text-brand-primary text-lg">
                🐦
              </a>
              <a href="#" className="text-gray-600 hover:text-brand-primary text-lg">
                📷
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="border-t border-gray-100 py-6 px-4 text-center text-sm text-gray-600">
        © 2026 Ochel Food Hub. All rights reserved.
      </div>
    </footer>
  );
}
