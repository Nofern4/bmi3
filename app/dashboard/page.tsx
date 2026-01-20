import { getSession } from "@/lib/auth";
import { getLatestBMIRecord } from "@/app/actions/bmi";
import { redirect } from "next/navigation";
import Link from "next/link";

export default async function DashboardPage() {
  const session = await getSession();
  if (!session) {
    redirect("/login");
  }

  const latestRecord = await getLatestBMIRecord();

  return (
    <div className="max-w-4xl mx-auto">
      <h1 className="text-3xl font-bold mb-6">Dashboard</h1>
      
      <div className="grid md:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-lg shadow-md border border-gray-200">
          <h2 className="text-xl font-semibold mb-4">Your Latest Status</h2>
          {latestRecord ? (
            <div className="space-y-2">
              <p><span className="font-medium">Date:</span> {latestRecord.record_date.toLocaleDateString()}</p>
              <p><span className="font-medium">BMI:</span> <span className="text-2xl font-bold text-blue-600">{latestRecord.bmi}</span></p>
              <p><span className="font-medium">Category:</span> <span className="px-2 py-1 bg-gray-100 rounded text-sm">{latestRecord.category}</span></p>
              <p className="text-sm text-gray-500 mt-2">Weight: {latestRecord.weight} kg | Height: {latestRecord.height} cm</p>
            </div>
          ) : (
            <p className="text-gray-500 italic">No records found. Start tracking today!</p>
          )}
        </div>

        <div className="bg-white p-6 rounded-lg shadow-md border border-gray-200 flex flex-col justify-center space-y-4">
          <Link 
            href="/dashboard/record" 
            className="block w-full text-center bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 transition text-lg font-medium"
          >
            Record New BMI
          </Link>
          <Link 
            href="/dashboard/history" 
            className="block w-full text-center bg-white border border-blue-600 text-blue-600 py-3 rounded-lg hover:bg-blue-50 transition text-lg font-medium"
          >
            View History
          </Link>
          <Link 
            href="/dashboard/report" 
            className="block w-full text-center bg-gray-800 text-white py-3 rounded-lg hover:bg-gray-900 transition text-lg font-medium"
          >
            View MIS Report
          </Link>
        </div>
      </div>
    </div>
  );
}
