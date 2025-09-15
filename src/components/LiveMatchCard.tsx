import { Match } from '@/types';

interface LiveMatchCardProps {
  match: Match;
}

export default function LiveMatchCard({ match }: LiveMatchCardProps) {
  return (
    <div className="bg-white rounded-xl shadow-lg border-2 border-red-200 overflow-hidden" onClick={(e)=>{e.preventDefault()}}>
      <div className="bg-gradient-to-r from-red-500 to-orange-500 text-white p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="w-2 h-2 bg-white rounded-full animate-pulse"></div>
            <span className="font-semibold">LIVE</span>
          </div>
          <div className="text-sm">
            {match.series} • {match.matchNumber}
          </div>
        </div>
      </div>

      <div className="p-6">
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div 
                className="w-12 h-12 rounded-full flex items-center justify-center text-white font-bold text-lg"
                style={{ backgroundColor: match.homeTeam.color }}
              >
                {match.homeTeam.shortName}
              </div>
              <div>
                <h3 className="font-semibold text-gray-900">{match.homeTeam.name}</h3>
                <p className="text-sm text-gray-500">Home</p>
              </div>
            </div>
            <div className="text-right">
              <div className="text-2xl font-bold text-gray-900">{match.homeScore}</div>
              <div className="text-sm text-gray-500">{match.homeOvers} overs</div>
            </div>
          </div>

          <div className="flex items-center justify-center">
            <div className="w-full h-px bg-gray-200"></div>
            <span className="px-4 text-gray-400 font-semibold">VS</span>
            <div className="w-full h-px bg-gray-200"></div>
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div 
                className="w-12 h-12 rounded-full flex items-center justify-center text-white font-bold text-lg"
                style={{ backgroundColor: match.awayTeam.color }}
              >
                {match.awayTeam.shortName}
              </div>
              <div>
                <h3 className="font-semibold text-gray-900">{match.awayTeam.name}</h3>
                <p className="text-sm text-gray-500">Away</p>
              </div>
            </div>
            <div className="text-right">
              <div className="text-2xl font-bold text-gray-900">{match.awayScore}</div>
              <div className="text-sm text-gray-500">{match.awayOvers} overs</div>
            </div>
          </div>
        </div>

        <div className="mt-6 pt-6 border-t border-gray-200">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <div>
              <span className="font-medium text-gray-700">Venue:</span>
              <p className="text-gray-600">{match.venue}</p>
            </div>
            <div>
              <span className="font-medium text-gray-700">Date & Time:</span>
              <p className="text-gray-600">
                {new Date(match.date).toLocaleDateString()} at {match.time}
              </p>
            </div>
            {match.tossWinner && (
              <div>
                <span className="font-medium text-gray-700">Toss:</span>
                <p className="text-gray-600">
                  {match.tossWinner} won the toss and chose to {match.tossDecision}
                </p>
              </div>
            )}
            {match.manOfTheMatch && (
              <div>
                <span className="font-medium text-gray-700">Man of the Match:</span>
                <p className="text-gray-600">{match.manOfTheMatch}</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
