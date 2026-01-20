"use client";

import { login } from "@/app/actions/auth";
import { useActionState } from "react";

export default function LoginPage() {
  const [state, formAction, isPending] = useActionState(async (prevState: any, formData: FormData) => {
    return await login(formData);
  }, null);

  return (
    <div className="flex min-h-[80vh] items-center justify-center">
      <div className="w-full max-w-md bg-white p-8 rounded-lg shadow-md border border-gray-200">
        <h2 className="text-2xl font-bold mb-6 text-center">Login</h2>
        
        {state?.error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4 text-sm">
            {state.error}
          </div>
        )}

        <form action={formAction} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Username</label>
            <input
              type="text"
              name="username"
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Enter username"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
            <input
              type="password"
              name="password"
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Enter password"
            />
          </div>

          <button
            type="submit"
            disabled={isPending}
            className="w-full bg-blue-600 text-white py-2 rounded-md hover:bg-blue-700 transition disabled:opacity-50"
          >
            {isPending ? "Logging in..." : "Login"}
          </button>
        </form>
        
        <div className="mt-6 flex justify-between text-sm pt-4 border-t border-gray-100">
          <a href="/forgot-password" className="text-blue-600 hover:underline">
            Forgot Password?
          </a>
          <p className="text-gray-600">
            No account?{" "}
            <a href="/register" className="text-blue-600 hover:underline">
              Register
            </a>
          </p>
        </div>

        {/* Preset Credentials Info */}
        <div className="mt-6 bg-gray-50 p-3 rounded border border-gray-200 text-xs">
          <p className="font-semibold text-gray-700 mb-1">Demo Credentials:</p>
          <div className="grid grid-cols-[auto_1fr] gap-x-2 gap-y-1">
            <span className="text-gray-500">User:</span>
            <span className="font-mono text-gray-800 bg-gray-200 px-1 rounded">laho</span>
            <span className="text-gray-500">Pass:</span>
            <span className="font-mono text-gray-800 bg-gray-200 px-1 rounded">laho123456789&</span>
          </div>
        </div>
      </div>
    </div>
  );
}
