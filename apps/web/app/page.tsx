import Link from 'next/link';

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      <header className="border-b border-slate-700/50 backdrop-blur-sm bg-slate-900/50">
        <div className="max-w-7xl mx-auto px-8 py-6">
          <h1 className="text-3xl font-light tracking-tight text-slate-100">
            Dynamic Ticketing Platform
          </h1>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-8 py-16">
        <div className="space-y-12">
          <div className="space-y-4">
            <h2 className="text-4xl font-light text-slate-100 tracking-tight">
              Intelligent Event Pricing
            </h2>
            <p className="text-lg text-slate-400 leading-relaxed max-w-2xl">
              A sophisticated platform for managing events with intelligent
              pricing algorithms and real-time availability tracking.
            </p>
          </div>

          <div className="grid gap-6 mt-12">
            <Link 
              href="/events"
              className="group bg-slate-800/40 border border-slate-700/50 rounded-lg p-8 hover:bg-slate-800/60 transition-all duration-300"
            >
              <h3 className="text-xl font-light text-slate-200 mb-3 group-hover:text-white transition-colors">
                Browse Events
              </h3>
              <p className="text-slate-400 leading-relaxed">
                View all available events with real-time pricing and availability.
              </p>
            </Link>

            <Link 
              href="/my-bookings"
              className="group bg-slate-800/40 border border-slate-700/50 rounded-lg p-8 hover:bg-slate-800/60 transition-all duration-300"
            >
              <h3 className="text-xl font-light text-slate-200 mb-3 group-hover:text-white transition-colors">
                My Bookings
              </h3>
              <p className="text-slate-400 leading-relaxed">
                View your existing bookings and track price changes.
              </p>
            </Link>

            <Link 
              href="/seed"
              className="group bg-slate-800/40 border border-slate-700/50 rounded-lg p-8 hover:bg-slate-800/60 transition-all duration-300"
            >
              <h3 className="text-xl font-light text-slate-200 mb-3 group-hover:text-white transition-colors">
                Seed Database
              </h3>
              <p className="text-slate-400 leading-relaxed">
                Populate the database with sample events for testing.
              </p>
            </Link>

            <div className="group bg-slate-800/40 border border-slate-700/50 rounded-lg p-8">
              <h3 className="text-xl font-light text-slate-200 mb-3">
                Dynamic Pricing Features
              </h3>
              <div className="space-y-3">
                <div className="flex items-center text-slate-300">
                  <span className="w-2 h-2 bg-orange-500 rounded-full mr-3"></span>
                  <span>Time-based pricing (closer to event = higher price)</span>
                </div>
                <div className="flex items-center text-slate-300">
                  <span className="w-2 h-2 bg-red-500 rounded-full mr-3"></span>
                  <span>Demand-based pricing (high booking velocity = higher price)</span>
                </div>
                <div className="flex items-center text-slate-300">
                  <span className="w-2 h-2 bg-yellow-500 rounded-full mr-3"></span>
                  <span>Inventory-based pricing (fewer tickets = higher price)</span>
                </div>
                <div className="flex items-center text-slate-300">
                  <span className="w-2 h-2 bg-green-500 rounded-full mr-3"></span>
                  <span>Concurrency control (prevents overselling)</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
