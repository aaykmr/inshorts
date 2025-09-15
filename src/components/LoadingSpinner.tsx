export default function LoadingSpinner() {
  return (
    <div className="flex flex-col items-center justify-center space-y-4">
      <div className="relative">
        <div className="w-16 h-16 border-4 border-orange-200 border-t-orange-500 rounded-full animate-spin"></div>
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="w-8 h-8 border-2 border-orange-200 border-t-orange-600 rounded-full animate-spin"></div>
        </div>
      </div>
      <div className="text-center">
        <h2 className="text-xl font-semibold text-gray-700 mb-2">Loading IPL Data</h2>
        <p className="text-gray-500">Fetching the latest match information...</p>
      </div>
    </div>
  );
}
