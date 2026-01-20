"use client";

import dynamic from "next/dynamic";

const ReportView = dynamic(() => import("./ReportView"), { ssr: false });

export default function ReportViewWrapper() {
  return <ReportView />;
}
