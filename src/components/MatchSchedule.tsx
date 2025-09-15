import { Match } from '@/types';
import { useState } from 'react';

interface MatchScheduleProps {
  schedule: Match[];
}

export default function MatchSchedule({ schedule }: MatchScheduleProps) {
  const [filter, setFilter] = useState<'all' | 'upcoming' | 'completed'>('all');

  if (schedule.length === 0) {
    return (
      <div className="text-center py-8">
        <p className="text-gray-500">Match schedule not available</p>
      </div>
    );
  }

  const filteredMatches = schedule.filter(match => {
    if (filter === 'all') return true;
    return match.status === filter;
  });

  const groupedMatches = filteredMatches.reduce((groups, match) => {
    const date = match.date;
    if (!groups[date]) {
      groups[date] = [];
    }
    groups[date].push(match);
    return groups;
  }, {} as Record<string, Match[]>);

  return (
    <div className="bg-white rounded-lg shadow-lg overflow-hidden">
      <div className="border-b border-gray-200">
        <nav className="flex space-x-8 px-6" aria-label="Tabs">
          {[
            { key: 'all', label: 'All Matches' },
            { key: 'upcoming', label: 'Upcoming' },
            { key: 'completed', label: 'Completed' }
          ].map((tab) => (
            <button
              key={tab.key}
              onClick={() => setFilter(tab.key as 'all' | 'upcoming' | 'completed')}
              className={`py-4 px-1 border-b-2 font-medium text-sm ${
                filter === tab.key
                  ? 'border-orange-500 text-orange-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </nav>
      </div>

      <div className="divide-y divide-gray-200">
        {Object.keys(groupedMatches).length === 0 ? (
          <div className="text-center py-8">
            <p className="text-gray-500">No matches found for the selected filter</p>
          </div>
        ) : (
          Object.entries(groupedMatches)
            .sort(([a], [b]) => new Date(a).getTime() - new Date(b).getTime())
            .map(([date, matches]) => (
              <div key={date}>
                <div className="bg-gray-50 px-6 py-3">
                  <h3 className="text-lg font-semibold text-gray-900">
                    {new Date(date).toLocaleDateString('en-US', {
                      weekday: 'long',
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric'
                    })}
                  </h3>
                </div>

                <div className="divide-y divide-gray-200">
                  {matches.map((match) => (
                    <div key={match.id} className="px-6 py-4 hover:bg-gray-50">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-4">
                          <div className="text-sm font-medium text-gray-500 w-20">
                            {match.matchNumber}
                          </div>

                          <div className="flex items-center space-x-3">
                            <div className="flex items-center space-x-2">
                              <div 
                                className="w-8 h-8 rounded-full flex items-center justify-center text-white font-bold text-xs"
                                style={{ backgroundColor: match.homeTeam.color }}
                              >
                                {match.homeTeam.shortName}
                              </div>
                              <span className="text-sm font-medium text-gray-900">
                                {match.homeTeam.name}
                              </span>
                            </div>

                            <span className="text-gray-400 font-medium">vs</span>

                            <div className="flex items-center space-x-2">
                              <div 
                                className="w-8 h-8 rounded-full flex items-center justify-center text-white font-bold text-xs"
                                style={{ backgroundColor: match.awayTeam.color }}
                              >
                                {match.awayTeam.shortName}
                              </div>
                              <span className="text-sm font-medium text-gray-900">
                                {match.awayTeam.name}
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center space-x-6">
                          <div className="text-sm text-gray-500 hidden md:block">
                            {match.venue}
                          </div>

                          <div className="text-sm font-medium text-gray-900">
                            {match.time}
                          </div>

                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                            match.status === 'live' 
                              ? 'bg-red-100 text-red-800' 
                              : match.status === 'upcoming'
                              ? 'bg-blue-100 text-blue-800'
                              : 'bg-gray-100 text-gray-800'
                          }`}>
                            {match.status === 'live' ? (
                              <div className="flex items-center">
                                <div className="w-1.5 h-1.5 bg-red-500 rounded-full mr-1 animate-pulse"></div>
                                Live
                              </div>
                            ) : (
                              match.status.charAt(0).toUpperCase() + match.status.slice(1)
                            )}
                          </span>
                        </div>
                      </div>

                      {match.status === 'completed' && match.result && (
                        <div className="mt-2 ml-24 text-sm text-gray-600">
                          {match.result}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            ))
        )}
      </div>
    </div>
  );
}
