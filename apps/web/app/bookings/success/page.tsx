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

async function getBooking(bookingId: number): Promise<{ booking: Booking; event: Event } | null> {
  const apiUrl = process.env.API_URL || 'http://localhost:3001';
  
  try {
    const [bookingResponse, eventsResponse] = await Promise.all([
      fetch(`${apiUrl}/bookings/${bookingId}`, { cache: 'no-store' }),
      fetch(`${apiUrl}/events`, { cache: 'no-store' })
    ]);
    
    if (!bookingResponse.ok || !eventsResponse.ok) {
      return null;
    }
    
    const booking: Booking = await bookingResponse.json();
    const events: Event[] = await eventsResponse.json();
    const event = events.find(e => e.id === booking.eventId);
    
    if (!event) {
      return null;
    }
    
    return { booking, event };
  } catch (error) {
    console.error('Error fetching booking:', error);
    return null;
  }
}

export default async function BookingSuccessPage({ 
  searchParams 
}: { 
  searchParams: { bookingId?: string } 
}) {
  const bookingId = searchParams.bookingId ? parseInt(searchParams.bookingId) : null;
  
  if (!bookingId) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-semibold text-slate-200 mb-4">Invalid Booking</h1>
          <p className="text-slate-400 mb-8">No booking ID provided.</p>
          <Link 
            href="/events" 
            className="inline-flex items-center px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
          >
            Browse Events
          </Link>
        </div>
      </div>
    );
  }

  const data = await getBooking(bookingId);
  
  if (!data) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-semibold text-slate-200 mb-4">Booking Not Found</h1>
          <p className="text-slate-400 mb-8">The requested booking could not be found.</p>
          <Link 
            href="/events" 
            className="inline-flex items-center px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
          >
            Browse Events
          </Link>
        </div>
      </div>
    );
  }

  const { booking, event } = data;
  const bookingDate = new Date(booking.bookingTimestamp);
  const eventDate = new Date(event.eventDate);
  const priceDifference = event.currentPrice - (booking.pricePaid / booking.quantity);
  const priceChangePercent = ((event.currentPrice - (booking.pricePaid / booking.quantity)) / (booking.pricePaid / booking.quantity)) * 100;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      <header className="border-b border-slate-700/50 backdrop-blur-sm bg-slate-900/50">
        <div className="max-w-7xl mx-auto px-8 py-6">
          <div className="flex items-center justify-between">
            <h1 className="text-3xl font-light tracking-tight text-slate-100">
              Booking Confirmation
            </h1>
            <Link 
              href="/events" 
              className="text-slate-400 hover:text-slate-200 transition-colors"
            >
              Browse More Events
            </Link>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-8 py-12">
        <div className="space-y-8">
          {/* Success Message */}
          <div className="text-center py-8">
            <div className="w-16 h-16 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <h2 className="text-3xl font-semibold text-slate-200 mb-2">
              Booking Confirmed!
            </h2>
            <p className="text-slate-400">
              Your tickets have been successfully booked.
            </p>
          </div>

          {/* Booking Details */}
          <div className="bg-slate-800/40 border border-slate-700/50 rounded-lg p-8">
            <h3 className="text-xl font-semibold text-slate-200 mb-6">Booking Details</h3>
            
            <div className="grid gap-6 md:grid-cols-2">
              <div className="space-y-4">
                <div>
                  <h4 className="text-lg font-semibold text-slate-300 mb-2">{event.name}</h4>
                  <p className="text-slate-400">{event.venue}</p>
                </div>
                
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-slate-300">Event Date:</span>
                    <span className="text-slate-300">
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
                  
                  <div className="flex justify-between">
                    <span className="text-slate-300">Booking Date:</span>
                    <span className="text-slate-300">
                      {bookingDate.toLocaleDateString('en-US', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </span>
                  </div>
                  
                  <div className="flex justify-between">
                    <span className="text-slate-300">Email:</span>
                    <span className="text-slate-300">{booking.userEmail}</span>
                  </div>
                </div>
              </div>
              
              <div className="space-y-4">
                <div className="bg-slate-700/30 rounded-lg p-4">
                  <h5 className="text-sm font-semibold text-slate-300 mb-3">Price Summary</h5>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-slate-300">Tickets:</span>
                      <span className="text-slate-300">{booking.quantity}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-300">Price per ticket:</span>
                      <span className="text-slate-300">${(booking.pricePaid / booking.quantity).toFixed(2)}</span>
                    </div>
                    <div className="border-t border-slate-600 pt-2">
                      <div className="flex justify-between text-lg font-semibold text-green-400">
                        <span>Total Paid:</span>
                        <span>${booking.pricePaid.toFixed(2)}</span>
                      </div>
                    </div>
                  </div>
                </div>
                
                {/* Price Comparison */}
                <div className="bg-slate-700/30 rounded-lg p-4">
                  <h5 className="text-sm font-semibold text-slate-300 mb-3">Current Price</h5>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-slate-300">Current price:</span>
                      <span className="text-slate-300">${event.currentPrice.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-300">Price change:</span>
                      <span className={priceDifference > 0 ? 'text-red-400' : 'text-green-400'}>
                        {priceDifference > 0 ? '+' : ''}${Math.abs(priceDifference).toFixed(2)} 
                        ({priceChangePercent > 0 ? '+' : ''}{priceChangePercent.toFixed(1)}%)
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link 
              href="/events" 
              className="inline-flex items-center px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
            >
              Browse More Events
            </Link>
            <Link 
              href={`/my-bookings?email=${encodeURIComponent(booking.userEmail)}`}
              className="inline-flex items-center px-6 py-3 bg-slate-600 hover:bg-slate-700 text-white rounded-lg transition-colors"
            >
              View My Bookings
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}






