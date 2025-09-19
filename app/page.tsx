import Link from "next/link";

export default function Home() {
  return (
    <div className="font-sans grid grid-rows-[20px_1fr_20px] items-center justify-items-center min-h-screen p-8 pb-20 gap-16 sm:p-20 bg-gray-900">
      <main className="flex flex-col gap-[32px] row-start-2 items-center text-center">
        <div className="space-y-4">
          <h1 className="text-6xl font-bold text-white mb-4">EVORA</h1>
          <h2 className="text-2xl text-gray-300 mb-8">RC Race Event</h2>
          <p className="text-lg text-gray-400 max-w-md">
            Welcome to the EVORA RC Race timing system. Track race results and view leaderboards.
          </p>
        </div>

        <div className="flex gap-4 items-center flex-col sm:flex-row">
          <Link
            href="/leaderboard"
            className="rounded-full border border-solid border-transparent transition-colors flex items-center justify-center bg-blue-600 text-white gap-2 hover:bg-blue-700 font-medium text-sm sm:text-base h-10 sm:h-12 px-6 sm:px-8 sm:w-auto"
          >
            View Leaderboard
          </Link>
          <Link
            href="/leaderboard"
            className="rounded-full border border-solid border-blue-500 transition-colors flex items-center justify-center hover:bg-blue-900 text-blue-400 font-medium text-sm sm:text-base h-10 sm:h-12 px-6 sm:px-8 w-full sm:w-auto"
          >
            Add New Entry
          </Link>
        </div>
      </main>
    </div>
  );
}
