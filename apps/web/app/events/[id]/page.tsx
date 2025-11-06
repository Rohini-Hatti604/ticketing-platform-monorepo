import Link from 'next/link';
import { notFound } from 'next/navigation';
import BookingForm from './booking-form';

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
  priceBreakdown: {
    basePrice: number;
    currentPrice: number;
    adjustments: {
      timeBased: { enabled: boolean; adjustment: number; description: string };
      demandBased: { enabled: boolean; adjustment: number; description: string };
      inventoryBased: { enabled: boolean; adjustment: number; description: string };
    };
  };
}

async function getEvent(id: number): Promise<Event | null> {
  const apiUrl = process.env.API_URL || 'http://localhost:3001';
  
  try {
    const response = await fetch(`${apiUrl}/events/${id}`, {
      cache: 'no-store', // Always get fresh data for pricing
    });
    
    if (!response.ok) {
      if (response.status === 404) {
        return null;
      }
      throw new Error('Failed to fetch event');
    }
    
    return await response.json();
  } catch (error) {
    console.error('Error fetching event:', error);
    return null;
  }
}

export default async function EventDetailPage({ params }: { params: { id: string } }) {
  const eventId = parseInt(params.id);
  const event = await getEvent(eventId);

  if (!event) {
    notFound();
  }

  const eventDate = new Date(event.eventDate);
  const isEventPassed = eventDate < new Date();
  const isSoldOut = event.ticketsRemaining === 0;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      <header className="border-b border-slate-700/50 backdrop-blur-sm bg-slate-900/50">
        <div className="max-w-7xl mx-auto px-8 py-6">
          <div className="flex items-center justify-between">
            <Link 
              href="/events" 
              className="text-slate-400 hover:text-slate-200 transition-colors"
            >
              ← Back to Events
            </Link>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-8 py-12">
        <div className="grid gap-12 lg:grid-cols-3">
          {/* Event Details */}
          <div className="lg:col-span-2 space-y-8">
            <div className="space-y-6">
              <div>
                <h1 className="text-4xl font-light text-slate-100 mb-4">
                  {event.name}
                </h1>
                <p className="text-lg text-slate-300 leading-relaxed">
                  {event.description}
                </p>
              </div>

              <div className="grid gap-6 md:grid-cols-2">
                <div className="bg-slate-800/40 border border-slate-700/50 rounded-lg p-6">
                  <h3 className="text-lg font-semibold text-slate-200 mb-3">Event Details</h3>
                  <div className="space-y-3">
                    <div className="flex items-center text-slate-300">
                      <span className="w-2 h-2 bg-blue-500 rounded-full mr-3"></span>
                      <span>{event.venue}</span>
                    </div>
                    <div className="flex items-center text-slate-300">
                      <span className="w-2 h-2 bg-green-500 rounded-full mr-3"></span>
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
                    <div className="flex items-center text-slate-300">
                      <span className="w-2 h-2 bg-purple-500 rounded-full mr-3"></span>
                      <span>{event.totalTickets} total tickets</span>
                    </div>
                  </div>
                </div>

                <div className="bg-slate-800/40 border border-slate-700/50 rounded-lg p-6">
                  <h3 className="text-lg font-semibold text-slate-200 mb-3">Availability</h3>
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span className="text-slate-300">Tickets Remaining:</span>
                      <span className="text-green-400 font-semibold">{event.ticketsRemaining}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-300">Tickets Sold:</span>
                      <span className="text-slate-300">{event.bookedTickets}</span>
                    </div>
                    <div className="w-full bg-slate-700 rounded-full h-2">
                      <div 
                        className="bg-green-500 h-2 rounded-full transition-all duration-300"
                        style={{ width: `${(event.bookedTickets / event.totalTickets) * 100}%` }}
                      ></div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Price Breakdown */}
              <div className="bg-slate-800/40 border border-slate-700/50 rounded-lg p-6">
                <h3 className="text-lg font-semibold text-slate-200 mb-4">Price Breakdown</h3>
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-slate-300">Base Price:</span>
                    <span className="text-slate-300">${event.priceBreakdown.basePrice.toFixed(2)}</span>
                  </div>
                  
                  {event.priceBreakdown.adjustments.timeBased.enabled && event.priceBreakdown.adjustments.timeBased.adjustment > 0 && (
                    <div className="flex justify-between items-center">
                      <span className="text-slate-300">Time-based adjustment:</span>
                      <span className="text-orange-400">+{event.priceBreakdown.adjustments.timeBased.adjustment * 100}%</span>
                    </div>
                  )}
                  
                  {event.priceBreakdown.adjustments.demandBased.enabled && event.priceBreakdown.adjustments.demandBased.adjustment > 0 && (
                    <div className="flex justify-between items-center">
                      <span className="text-slate-300">Demand-based adjustment:</span>
                      <span className="text-red-400">+{event.priceBreakdown.adjustments.demandBased.adjustment * 100}%</span>
                    </div>
                  )}
                  
                  {event.priceBreakdown.adjustments.inventoryBased.enabled && event.priceBreakdown.adjustments.inventoryBased.adjustment > 0 && (
                    <div className="flex justify-between items-center">
                      <span className="text-slate-300">Inventory-based adjustment:</span>
                      <span className="text-yellow-400">+{event.priceBreakdown.adjustments.inventoryBased.adjustment * 100}%</span>
                    </div>
                  )}
                  
                  <div className="border-t border-slate-700/50 pt-4">
                    <div className="flex justify-between items-center">
                      <span className="text-xl font-semibold text-slate-200">Current Price:</span>
                      <span className="text-2xl font-bold text-green-400">${event.currentPrice.toFixed(2)}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Booking Form */}
          <div className="lg:col-span-1">
            <div className="bg-slate-800/40 border border-slate-700/50 rounded-lg p-6 sticky top-8">
              <h2 className="text-2xl font-semibold text-slate-200 mb-6">Book Tickets</h2>
              
              {isEventPassed ? (
                <div className="text-center py-8">
                  <div className="text-red-400 text-lg font-semibold mb-2">Event Has Passed</div>
                  <p className="text-slate-400">This event is no longer available for booking.</p>
                </div>
              ) : isSoldOut ? (
                <div className="text-center py-8">
                  <div className="text-red-400 text-lg font-semibold mb-2">Sold Out</div>
                  <p className="text-slate-400">All tickets for this event have been sold.</p>
                </div>
              ) : (
                <BookingForm eventId={event.id} currentPrice={event.currentPrice} />
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}






