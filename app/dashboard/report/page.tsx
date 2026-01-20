import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import ReportViewWrapper from "./ReportViewWrapper";

export default async function ReportPage() {
  const session = await getSession();
  if (!session) {
    redirect("/login");
  }

  return (
    <div className="max-w-5xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-bold">MIS Report</h1>
        <Link href="/dashboard" className="text-blue-600 hover:underline">
          &larr; Back to Dashboard
        </Link>
      </div>

      <ReportViewWrapper />
    </div>
  );
}
