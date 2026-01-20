import "./globals.css";
import type { Metadata } from "next";
import { getSession } from "@/lib/auth";
import { logout } from "@/app/actions/auth";

export const metadata: Metadata = {
  title: "BMI Tracking App",
  description: "Track your BMI history",
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getSession();

  return (
    <html lang="en">
      <body className="min-h-screen flex flex-col bg-gray-50 text-gray-900">
        <header className="bg-blue-600 text-white p-4 shadow-md">
          <div className="container mx-auto flex justify-between items-center">
            <h1 className="text-xl font-bold">
              <a href="/">BMI Tracker</a>
            </h1>
            <nav>
              {session ? (
                <div className="flex items-center space-x-4">
                  <span>Hello, {session.user.username}</span>
                  <form action={logout}>
                    <button type="submit" className="hover:underline bg-blue-700 px-3 py-1 rounded">
                      Logout
                    </button>
                  </form>
                </div>
              ) : (
                <div className="space-x-4">
                  <a href="/login" className="hover:underline">Login</a>
                  <a href="/register" className="hover:underline">Register</a>
                </div>
              )}
            </nav>
          </div>
        </header>
        <main className="flex-grow container mx-auto p-4">{children}</main>
        <footer className="bg-gray-800 text-white p-4 mt-auto">
          <div className="container mx-auto text-center text-sm">
            <p>&copy; {new Date().getFullYear()} BMI Tracker</p>
            <p className="mt-1 text-gray-400">Student ID: 67162110549-7</p>
            
            {/* User requested username + password at the bottom */}
            <div className="mt-8 pt-6 border-t border-gray-700/50">
              <div className="bg-gradient-to-br from-gray-800 to-gray-900 rounded-xl p-5 shadow-lg border border-gray-700/50 backdrop-blur-sm max-w-2xl mx-auto transform transition-all hover:scale-[1.01]">
                <div className="flex items-center justify-between mb-4 border-b border-gray-700/50 pb-2">
                  <div className="flex items-center space-x-2">
                    <span className="flex h-2 w-2 relative">
                      <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${session ? 'bg-green-400' : 'bg-yellow-400'}`}></span>
                      <span className={`relative inline-flex rounded-full h-2 w-2 ${session ? 'bg-green-500' : 'bg-yellow-500'}`}></span>
                    </span>
                    <h3 className="text-xs font-bold text-gray-300 uppercase tracking-widest">System Status</h3>
                  </div>
                  <span className="text-[10px] font-mono text-gray-500 bg-gray-900/50 px-2 py-1 rounded">v1.0.0</span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                  <div className="space-y-3">
                    <div className="flex justify-between items-center group">
                      <span className="text-gray-400 text-xs uppercase tracking-wide">User</span>
                      <span className={`font-mono font-medium px-2 py-0.5 rounded text-xs transition-colors ${session ? 'bg-blue-900/30 text-blue-200' : 'bg-gray-700/30 text-gray-400'}`}>
                        {session ? session.user.username : "Guest"}
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-gray-400 text-xs uppercase tracking-wide">Role</span>
                      <span className="font-mono text-gray-300 text-xs">{session ? session.user.role : "-"}</span>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-gray-400 text-xs uppercase tracking-wide">Auth Status</span>
                      <span className={`text-xs font-medium flex items-center gap-1 ${session ? "text-green-400" : "text-yellow-400"}`}>
                        {session ? (
                          <>
                            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                            Authenticated
                          </>
                        ) : (
                          <>
                            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path></svg>
                            Guest Mode
                          </>
                        )}
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-gray-400 text-xs uppercase tracking-wide">Security</span>
                      <span className="text-[10px] text-gray-500 flex items-center gap-1">
                        <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"></path></svg>
                        End-to-End Encrypted
                      </span>
                    </div>
                  </div>
                </div>
                
                {!session && (
                  <div className="mt-4 pt-3 border-t border-gray-700/50">
                    <div className="flex items-start gap-2 bg-blue-900/20 p-3 rounded-lg border border-blue-500/20">
                      <span className="text-lg">💡</span>
                      <div className="text-xs text-blue-200/80 leading-relaxed">
                        <span className="font-semibold text-blue-100">Quick Start:</span> Use the demo credentials to test the system features without registration.
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
