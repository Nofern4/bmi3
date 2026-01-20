export default function Home() {
  return (
    <div className="flex flex-col items-center justify-center py-12">
      <h2 className="text-3xl font-bold mb-6">Welcome to BMI Tracker</h2>
      <p className="text-lg text-gray-600 mb-8 text-center max-w-md">
        Monitor your health journey by tracking your Body Mass Index (BMI) over
        time.
      </p>
      <div className="space-x-4">
        <a
          href="/login"
          className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition"
        >
          Login
        </a>
        <a
          href="/register"
          className="bg-gray-200 text-gray-800 px-6 py-3 rounded-lg hover:bg-gray-300 transition"
        >
          Register
        </a>
      </div>
    </div>
  );
}
