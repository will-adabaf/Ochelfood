import Link from 'next/link';

export default function Home() {
  return (
    <div className="bg-brand-background">
      {/* Hero section */}
      <div className="max-w-6xl mx-auto px-4 py-12 md:py-24">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
          <div>
            <h1 className="text-5xl md:text-6xl font-bold text-brand-primary mb-4">
              Ochel Food Hub
            </h1>
            <p className="text-xl text-gray-600 mb-3">
              Ghanaian, Burgers, Pizza
            </p>
            <p className="text-gray-600 mb-8">
              Fast and delicious food delivery in Ghana. Order your favorite meals from the best restaurants and have them delivered to your door.
            </p>
            <div className="flex gap-4">
              <Link
                href="/menu"
                className="px-8 py-3 bg-brand-primary text-white rounded-lg font-semibold hover:bg-opacity-90 transition-opacity"
              >
                Browse Menu
              </Link>
              <Link
                href="/login"
                className="px-8 py-3 border-2 border-brand-primary text-brand-primary rounded-lg font-semibold hover:bg-gray-50 transition-colors"
              >
                Sign In
              </Link>
            </div>
          </div>

          <div className="bg-gradient-to-br from-brand-primary/10 to-brand-secondary/10 h-80 rounded-lg flex items-center justify-center text-gray-400">
            [Hero Image: Cooking Spices]
          </div>
        </div>
      </div>

      {/* Stats section */}
      <div className="bg-white border-t border-gray-100 py-12">
        <div className="max-w-6xl mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 text-center">
            <div>
              <div className="text-3xl font-bold text-brand-primary">500+</div>
              <div className="text-gray-600 mt-2">Happy Customers</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-brand-primary">50+</div>
              <div className="text-gray-600 mt-2">Restaurants</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-brand-primary">4.5★</div>
              <div className="text-gray-600 mt-2">Average Rating</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-brand-primary">30-45</div>
              <div className="text-gray-600 mt-2">Min Delivery Time</div>
            </div>
          </div>
        </div>
      </div>

      {/* Features section */}
      <div className="max-w-6xl mx-auto px-4 py-16">
        <h2 className="text-3xl font-bold text-center text-brand-primary mb-12">
          Why Choose Ochel Food Hub?
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="bg-white p-8 rounded-lg border border-gray-100 text-center">
            <div className="text-4xl mb-4">🍽️</div>
            <h3 className="font-semibold text-brand-primary text-lg mb-2">Fresh Food</h3>
            <p className="text-gray-600">
              Quality meals prepared fresh for every order. We ensure the best ingredients and authentic recipes.
            </p>
          </div>

          <div className="bg-white p-8 rounded-lg border border-gray-100 text-center">
            <div className="text-4xl mb-4">🚚</div>
            <h3 className="font-semibold text-brand-primary text-lg mb-2">Fast Delivery</h3>
            <p className="text-gray-600">
              Quick and reliable delivery to your door. Track your order in real-time.
            </p>
          </div>

          <div className="bg-white p-8 rounded-lg border border-gray-100 text-center">
            <div className="text-4xl mb-4">💳</div>
            <h3 className="font-semibold text-brand-primary text-lg mb-2">Easy Payment</h3>
            <p className="text-gray-600">
              Multiple payment options available. Safe and secure transactions.
            </p>
          </div>
        </div>
      </div>

      {/* CTA section */}
      <div className="bg-brand-primary text-white py-12">
        <div className="max-w-6xl mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold mb-4">
            Ready to order your meal?
          </h2>
          <p className="text-lg mb-8 opacity-90">
            Browse our wide selection of delicious food from top-rated restaurants.
          </p>
          <Link
            href="/menu"
            className="inline-block px-8 py-3 bg-white text-brand-primary rounded-lg font-semibold hover:bg-gray-100 transition-colors"
          >
            Start Ordering
          </Link>
        </div>
      </div>
    </div>
  );
}
