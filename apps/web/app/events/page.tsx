import Link from 'next/link';

interface Event {
  id: number;
  name: string;
  description: string;
  venue: string;
  eventDate: string;
  totalTickets: number;
  bookedTickets: number;
  currentPrice: number;
  ticketsRemaining: number;
}

async function getEvents(): Promise<Event[]> {
  const apiUrl = process.env.API_URL || 'http://localhost:3001';
  
  try {
    const response = await fetch(`${apiUrl}/events`, {
      cache: 'no-store', // Always get fresh data for pricing
      headers: {
        'Content-Type': 'application/json',
      },
    });
    
    if (!response.ok) {
      // Don't throw - just log as warning and return empty array
      if (process.env.NODE_ENV === 'development') {
        console.warn(`⚠️ API returned ${response.status}: ${response.statusText}`);
      }
      return [];
    }
    
    const data = await response.json();
    
    // API returns { events: [...], pagination: {...} }, but we need just the array
    if (data.events && Array.isArray(data.events)) {
      return data.events;
    }
    
    // Fallback: if it's already an array, return it
    if (Array.isArray(data)) {
      return data;
    }
    
    // If no events found, return empty array
    return [];
  } catch (error: any) {
    // Handle fetch failures gracefully (API might be down or starting)
    // Silently handle network errors - don't log to console in production
    // The page will show "No events available" instead
    if (process.env.NODE_ENV === 'development') {
      console.warn('⚠️ Could not connect to API (it might be starting):', error.message || 'fetch failed');
    }
    // Return empty array instead of crashing
    return [];
  }
}

export default async function EventsPage() {
  const events = await getEvents();

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      <header className="border-b border-slate-700/50 backdrop-blur-sm bg-slate-900/50">
        <div className="max-w-7xl mx-auto px-8 py-6">
          <div className="flex items-center justify-between">
            <h1 className="text-3xl font-light tracking-tight text-slate-100">
              Events
            </h1>
            <Link 
              href="/" 
              className="text-slate-400 hover:text-slate-200 transition-colors"
            >
              ← Back to Home
            </Link>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-8 py-12">
        {events.length === 0 ? (
          <div className="text-center py-16">
            <h2 className="text-2xl font-light text-slate-300 mb-4">
              No events available
            </h2>
            <p className="text-slate-400 mb-8">
              Check back later for upcoming events.
            </p>
            <Link 
              href="/seed" 
              className="inline-flex items-center px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
            >
              Seed Database
            </Link>
          </div>
        ) : (
          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
            {events.map((event) => (
              <div 
                key={event.id}
                className="group bg-slate-800/40 border border-slate-700/50 rounded-lg p-6 hover:bg-slate-800/60 transition-all duration-300"
              >
                <div className="space-y-4">
                  <div>
                    <h3 className="text-xl font-semibold text-slate-200 mb-2 group-hover:text-white transition-colors">
                      {event.name}
                    </h3>
                    <p className="text-slate-400 text-sm line-clamp-2">
                      {event.description}
                    </p>
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center text-sm text-slate-300">
                      <span className="w-2 h-2 bg-blue-500 rounded-full mr-2"></span>
                      {event.venue}
                    </div>
                    <div className="flex items-center text-sm text-slate-300">
                      <span className="w-2 h-2 bg-green-500 rounded-full mr-2"></span>
                      {new Date(event.eventDate).toLocaleDateString('en-US', {
                        weekday: 'long',
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-4 border-t border-slate-700/50">
                    <div className="space-y-1">
                      <div className="text-2xl font-bold text-green-400">
                        ${typeof event.currentPrice === 'string' ? parseFloat(event.currentPrice).toFixed(2) : event.currentPrice.toFixed(2)}
                      </div>
                      <div className="text-sm text-slate-400">
                        {event.ticketsRemaining} tickets remaining
                      </div>
                    </div>
                    
                    <Link
                      href={`/events/${event.id}`}
                      className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium transition-colors"
                    >
                      View Details
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}




