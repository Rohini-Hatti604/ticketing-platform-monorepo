'use client';

import { useState } from 'react';
import Link from 'next/link';

export default function SeedPage() {
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<{ success: boolean; message: string; data?: any } | null>(null);

  const handleSeed = async () => {
    setIsLoading(true);
    setResult(null);

    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
      
      const response = await fetch(`${apiUrl}/seed`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error('Failed to seed database');
      }

      const data = await response.json();
      setResult({ success: true, message: 'Database seeded successfully!', data });
    } catch (error) {
      setResult({ 
        success: false, 
        message: error instanceof Error ? error.message : 'An error occurred' 
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      <header className="border-b border-slate-700/50 backdrop-blur-sm bg-slate-900/50">
        <div className="max-w-7xl mx-auto px-8 py-6">
          <div className="flex items-center justify-between">
            <h1 className="text-3xl font-light tracking-tight text-slate-100">
              Database Seed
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
        <div className="space-y-8">
          <div className="text-center">
            <h2 className="text-2xl font-semibold text-slate-200 mb-4">
              Seed Database with Sample Data
            </h2>
            <p className="text-slate-400 mb-8">
              This will populate the database with sample events for testing the dynamic pricing system.
            </p>
          </div>

          <div className="bg-slate-800/40 border border-slate-700/50 rounded-lg p-8">
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-semibold text-slate-200 mb-4">Sample Events</h3>
                <div className="space-y-3">
                  <div className="flex items-center text-slate-300">
                    <span className="w-2 h-2 bg-blue-500 rounded-full mr-3"></span>
                    <span>Tech Conference 2024 - 500 tickets, $150 base price</span>
                  </div>
                  <div className="flex items-center text-slate-300">
                    <span className="w-2 h-2 bg-green-500 rounded-full mr-3"></span>
                    <span>Music Festival Summer - 2000 tickets, $75 base price</span>
                  </div>
                  <div className="flex items-center text-slate-300">
                    <span className="w-2 h-2 bg-purple-500 rounded-full mr-3"></span>
                    <span>Startup Pitch Competition - 100 tickets, $25 base price</span>
                  </div>
                </div>
              </div>

              <div>
                <h3 className="text-lg font-semibold text-slate-200 mb-4">Pricing Rules</h3>
                <div className="grid gap-4 md:grid-cols-3">
                  <div className="bg-slate-700/30 rounded-lg p-4">
                    <h4 className="text-sm font-semibold text-orange-400 mb-2">Time-Based</h4>
                    <p className="text-xs text-slate-300">
                      Prices increase as event date approaches
                    </p>
                  </div>
                  <div className="bg-slate-700/30 rounded-lg p-4">
                    <h4 className="text-sm font-semibold text-red-400 mb-2">Demand-Based</h4>
                    <p className="text-xs text-slate-300">
                      Prices increase with high booking velocity
                    </p>
                  </div>
                  <div className="bg-slate-700/30 rounded-lg p-4">
                    <h4 className="text-sm font-semibold text-yellow-400 mb-2">Inventory-Based</h4>
                    <p className="text-xs text-slate-300">
                      Prices increase as tickets sell out
                    </p>
                  </div>
                </div>
              </div>

              <button
                onClick={handleSeed}
                disabled={isLoading}
                className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-slate-600 disabled:cursor-not-allowed text-white font-semibold py-3 px-4 rounded-lg transition-colors"
              >
                {isLoading ? 'Seeding Database...' : 'Seed Database'}
              </button>

              {result && (
                <div className={`rounded-lg p-4 ${
                  result.success 
                    ? 'bg-green-900/50 border border-green-700 text-green-300' 
                    : 'bg-red-900/50 border border-red-700 text-red-300'
                }`}>
                  <div className="font-semibold mb-2">
                    {result.success ? 'Success!' : 'Error'}
                  </div>
                  <div className="text-sm">{result.message}</div>
                  
                  {result.success && result.data && (
                    <div className="mt-4 text-sm">
                      <div className="font-semibold mb-2">Created Events:</div>
                      <div className="space-y-1">
                        {result.data.events?.map((event: any) => (
                          <div key={event.id} className="text-slate-300">
                            • {event.name} - {event.totalTickets} tickets, ${event.basePrice} base price
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          <div className="text-center">
            <Link 
              href="/events" 
              className="inline-flex items-center px-6 py-3 bg-slate-600 hover:bg-slate-700 text-white rounded-lg transition-colors"
            >
              Browse Events
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}






