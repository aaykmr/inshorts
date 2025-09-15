'use client';

import { useState, useEffect } from 'react';
import { IPLData, ScrapingResult } from '@/types';
import LiveMatchCard from '@/components/LiveMatchCard';
import UpcomingMatches from '@/components/UpcomingMatches';
import PointsTable from '@/components/PointsTable';
import MatchSchedule from '@/components/MatchSchedule';
import LoadingSpinner from '@/components/LoadingSpinner';

export default function Home() {
  const [data, setData] = useState<IPLData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<string | null>(null);

  const fetchData = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/scrape');
      const result: ScrapingResult = await response.json();
      
      if (result.success && result.data) {
        setData(result.data);
        setLastUpdated(result.lastUpdated);
        setError(null);
      } else {
        setError(result.error || 'Failed to fetch data');
      }
    } catch (err) {
      setError('Network error occurred');
      console.error('Error fetching data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    
    const interval = setInterval(fetchData, 5 * 60 * 1000);
    return () => clearInterval(interval);
  }, []);

  if (loading && !data) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-orange-50 to-red-50 flex items-center justify-center">
        <LoadingSpinner />
      </div>
    );
  }

  if (error && !data) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-orange-50 to-red-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-red-600 mb-4">Error Loading Data</h1>
          <p className="text-gray-600 mb-4">{error}</p>
          <button
            onClick={fetchData}
            className="bg-orange-500 text-white px-6 py-2 rounded-lg hover:bg-orange-600 transition-colors"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  if (!data) return null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 to-red-50">
      <header className="bg-white shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-r from-orange-500 to-red-500 rounded-full flex items-center justify-center">
                <span className="text-white font-bold text-lg">IPL</span>
              </div>
              <h1 className="text-2xl font-bold text-gray-900">IPL T20 Live Dashboard</h1>
            </div>
            <div className="text-sm text-gray-500">
              {lastUpdated && `Last updated: ${new Date(lastUpdated).toLocaleTimeString()}`}
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {data.liveMatch && (
          <section className="mb-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center">
              <span className="w-3 h-3 bg-red-500 rounded-full mr-3 animate-pulse"></span>
              Live Match
            </h2>
            <LiveMatchCard match={data.liveMatch} />
          </section>
        )}

        {data.upcomingMatches.length > 0 && (
          <section className="mb-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Upcoming Matches</h2>
            <UpcomingMatches matches={data.upcomingMatches} />
          </section>
        )}

        {data.pointsTable.length > 0 && (
          <section className="mb-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Points Table</h2>
            <PointsTable pointsTable={data.pointsTable} />
          </section>
        )}

        {data.schedule.length > 0 && (
          <section className="mb-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Match Schedule</h2>
            <MatchSchedule schedule={data.schedule} />
          </section>
        )}
      </main>

      
    </div>
  );
}