"use client";

import { useEffect, useState } from "react";

type ImportLog = {
	fileName: string;
	timestamp: string;
	totalFetched: number;
	totalImported: number;
	newJobs: number;
	updatedJobs: number;
	failedJobs: number;
	failureReasons?: string[];
};

export default function ImportHistoryPage() {
	const [logs, setLogs] = useState<ImportLog[]>([]);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState<string | null>(null);

	useEffect(() => {
		const load = async () => {
			try {
				setLoading(true);
				const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/imports/logs`);
				if (!res.ok) throw new Error(`Failed: ${res.status}`);
				const data = await res.json();
				setLogs(data);
			} catch (e: any) {
				setError(e?.message || "Failed to load logs");
			} finally {
				setLoading(false);
			}
		};
		load();
	}, []);

	return (
		<div className="p-6">
			<h1 className="text-2xl font-semibold mb-4">Import History</h1>
			{loading && <div>Loading…</div>}
			{error && <div className="text-red-600">{error}</div>}
			{!loading && !error && (
				<div className="overflow-x-auto">
					<table className="min-w-full border text-sm">
						<thead>
							<tr className="bg-gray-50">
								<th className="px-3 py-2 border">File Name (Feed URL)</th>
								<th className="px-3 py-2 border">Timestamp</th>
								<th className="px-3 py-2 border">Total</th>
								<th className="px-3 py-2 border">Imported</th>
								<th className="px-3 py-2 border">New</th>
								<th className="px-3 py-2 border">Updated</th>
								<th className="px-3 py-2 border">Failed</th>
							</tr>
						</thead>
						<tbody>
							{logs.map((l, idx) => (
								<tr key={idx} className="odd:bg-white even:bg-gray-50">
									<td className="px-3 py-2 border align-top break-all">{l.fileName}</td>
									<td className="px-3 py-2 border align-top">{new Date(l.timestamp).toLocaleString()}</td>
									<td className="px-3 py-2 border align-top">{l.totalFetched}</td>
									<td className="px-3 py-2 border align-top">{l.totalImported}</td>
									<td className="px-3 py-2 border align-top">{l.newJobs}</td>
									<td className="px-3 py-2 border align-top">{l.updatedJobs}</td>
									<td className="px-3 py-2 border align-top">{l.failedJobs}</td>
								</tr>
							))}
						</tbody>
					</table>
				</div>
			)}
		</div>
	);
}

