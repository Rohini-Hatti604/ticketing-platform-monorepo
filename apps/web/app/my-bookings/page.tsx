import Link from 'next/link';

interface Booking {
  id: number;
  eventId: number;
  userEmail: string;
  quantity: number;
  pricePaid: number;
  bookingTimestamp: string;
}

interface Event {
  id: number;
  name: string;
  venue: string;
  eventDate: string;
  currentPrice: number;
}

async function getUserBookings(email: string): Promise<{ booking: Booking; event: Event }[]> {
  const apiUrl = process.env.API_URL || 'http://localhost:3001';
  
  try {
    // Fetch bookings and events separately with better error handling
    let bookingsResponse: Response;
    let eventsResponse: Response;
    
    try {
      bookingsResponse = await fetch(`${apiUrl}/bookings?userEmail=${encodeURIComponent(email)}`, { 
        cache: 'no-store',
        headers: {
          'Content-Type': 'application/json',
        },
      });
    } catch (error: any) {
      // Handle fetch failures gracefully (API might be down or starting)
      if (process.env.NODE_ENV === 'development') {
        console.warn('⚠️ Could not fetch bookings (API might be starting):', error.message || 'fetch failed');
      }
      return [];
    }
    
    try {
      eventsResponse = await fetch(`${apiUrl}/events`, { 
        cache: 'no-store',
        headers: {
          'Content-Type': 'application/json',
        },
      });
    } catch (error: any) {
      // Handle fetch failures gracefully (API might be down or starting)
      if (process.env.NODE_ENV === 'development') {
        console.warn('⚠️ Could not fetch events (API might be starting):', error.message || 'fetch failed');
      }
      return [];
    }
    
    if (!bookingsResponse.ok) {
      // Don't throw - just log as warning and return empty array
      if (process.env.NODE_ENV === 'development') {
        console.warn(`⚠️ Bookings API returned ${bookingsResponse.status}: ${bookingsResponse.statusText}`);
      }
      return [];
    }
    
    if (!eventsResponse.ok) {
      // Don't throw - just log as warning and return empty array
      if (process.env.NODE_ENV === 'development') {
        console.warn(`⚠️ Events API returned ${eventsResponse.status}: ${eventsResponse.statusText}`);
      }
      return [];
    }
    
    const bookingsData = await bookingsResponse.json();
    const eventsData = await eventsResponse.json();
    
    // Handle API response format - could be array or object with pagination
    const bookings: Booking[] = Array.isArray(bookingsData) 
      ? bookingsData 
      : (bookingsData.bookings || []);
    
    const events: Event[] = Array.isArray(eventsData)
      ? eventsData
      : (eventsData.events || []);
    
    return bookings.map(booking => {
      const event = events.find(e => e.id === booking.eventId);
      return { booking, event: event! };
    }).filter(item => item.event);
  } catch (error: any) {
    console.error('Error fetching user bookings:', error.message || error);
    return [];
  }
}

export default async function MyBookingsPage({ 
  searchParams 
}: { 
  searchParams: Promise<{ email?: string }> 
}) {
  const params = await searchParams;
  const email = params.email;
  
  if (!email) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
        <header className="border-b border-slate-700/50 backdrop-blur-sm bg-slate-900/50">
          <div className="max-w-7xl mx-auto px-8 py-6">
            <div className="flex items-center justify-between">
              <h1 className="text-3xl font-light tracking-tight text-slate-100">
                My Bookings
              </h1>
              <Link 
                href="/events" 
                className="text-slate-400 hover:text-slate-200 transition-colors"
              >
                Browse Events
              </Link>
            </div>
          </div>
        </header>

        <main className="max-w-4xl mx-auto px-8 py-12">
          <div className="text-center py-16">
            <h2 className="text-2xl font-semibold text-slate-200 mb-4">
              View Your Bookings
            </h2>
            <p className="text-slate-400 mb-8">
              Please provide your email address to view your bookings.
            </p>
            <div className="max-w-md mx-auto">
              <form method="GET" className="space-y-4">
                <input
                  type="email"
                  name="email"
                  placeholder="your@email.com"
                  required
                  className="w-full px-4 py-3 bg-slate-700/50 border border-slate-600 rounded-lg text-slate-200 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
                <button
                  type="submit"
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-4 rounded-lg transition-colors"
                >
                  View Bookings
                </button>
              </form>
            </div>
          </div>
        </main>
      </div>
    );
  }

  const bookings = await getUserBookings(email);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      <header className="border-b border-slate-700/50 backdrop-blur-sm bg-slate-900/50">
        <div className="max-w-7xl mx-auto px-8 py-6">
          <div className="flex items-center justify-between">
            <h1 className="text-3xl font-light tracking-tight text-slate-100">
              My Bookings
            </h1>
            <Link 
              href="/events" 
              className="text-slate-400 hover:text-slate-200 transition-colors"
            >
              Browse Events
            </Link>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-8 py-12">
        {bookings.length === 0 ? (
          <div className="text-center py-16">
            <h2 className="text-2xl font-semibold text-slate-200 mb-4">
              No Bookings Found
            </h2>
            <p className="text-slate-400 mb-8">
              No bookings found for {email}. Try a different email address or book some events.
            </p>
            <Link 
              href="/events" 
              className="inline-flex items-center px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
            >
              Browse Events
            </Link>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold text-slate-200">
                Your Bookings ({bookings.length})
              </h2>
              <p className="text-slate-400">{email}</p>
            </div>

            <div className="grid gap-6">
              {bookings.map(({ booking, event }) => {
                const bookingDate = new Date(booking.bookingTimestamp);
                const eventDate = new Date(event.eventDate);
                const isEventPassed = eventDate < new Date();
                const priceDifference = event.currentPrice - (booking.pricePaid / booking.quantity);
                const priceChangePercent = ((event.currentPrice - (booking.pricePaid / booking.quantity)) / (booking.pricePaid / booking.quantity)) * 100;

                return (
                  <div 
                    key={booking.id}
                    className="bg-slate-800/40 border border-slate-700/50 rounded-lg p-6"
                  >
                    <div className="grid gap-6 md:grid-cols-3">
                      <div className="md:col-span-2 space-y-4">
                        <div>
                          <h3 className="text-xl font-semibold text-slate-200 mb-2">
                            {event.name}
                          </h3>
                          <p className="text-slate-400">{event.venue}</p>
                        </div>

                        <div className="grid gap-4 md:grid-cols-2">
                          <div className="space-y-2">
                            <div className="flex items-center text-sm text-slate-300">
                              <span className="w-2 h-2 bg-green-500 rounded-full mr-2"></span>
                              <span>
                                {eventDate.toLocaleDateString('en-US', {
                                  weekday: 'long',
                                  year: 'numeric',
                                  month: 'long',
                                  day: 'numeric',
                                  hour: '2-digit',
                                  minute: '2-digit'
                                })}
                              </span>
                            </div>
                            <div className="flex items-center text-sm text-slate-300">
                              <span className="w-2 h-2 bg-blue-500 rounded-full mr-2"></span>
                              <span>Booked on {bookingDate.toLocaleDateString()}</span>
                            </div>
                            {isEventPassed && (
                              <div className="flex items-center text-sm text-red-400">
                                <span className="w-2 h-2 bg-red-500 rounded-full mr-2"></span>
                                <span>Event has passed</span>
                              </div>
                            )}
                          </div>

                          <div className="space-y-2">
                            <div className="flex justify-between">
                              <span className="text-slate-300">Tickets:</span>
                              <span className="text-slate-300">{booking.quantity}</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-slate-300">Price paid:</span>
                              <span className="text-slate-300">${(booking.pricePaid / booking.quantity).toFixed(2)} each</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-slate-300">Total paid:</span>
                              <span className="text-green-400 font-semibold">${booking.pricePaid.toFixed(2)}</span>
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="space-y-4">
                        <div className="bg-slate-700/30 rounded-lg p-4">
                          <h4 className="text-sm font-semibold text-slate-300 mb-3">Current Price</h4>
                          <div className="space-y-2">
                            <div className="flex justify-between">
                              <span className="text-slate-300">Current:</span>
                              <span className="text-slate-300">${event.currentPrice.toFixed(2)}</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-slate-300">Change:</span>
                              <span className={priceDifference > 0 ? 'text-red-400' : 'text-green-400'}>
                                {priceDifference > 0 ? '+' : ''}${Math.abs(priceDifference).toFixed(2)} 
                                ({priceChangePercent > 0 ? '+' : ''}{priceChangePercent.toFixed(1)}%)
                              </span>
                            </div>
                          </div>
                        </div>

                        <Link
                          href={`/events/${event.id}`}
                          className="block w-full text-center px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium transition-colors"
                        >
                          View Event
                        </Link>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}





