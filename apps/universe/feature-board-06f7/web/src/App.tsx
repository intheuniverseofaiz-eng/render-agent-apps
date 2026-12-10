import { useEffect, useState } from "react";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
	createRequest,
	fetchRequests,
	upvoteRequest,
	type FeatureRequest,
} from "@/lib/api";

const TITLE_MAX = 80;
const DESC_MAX = 280;

export function App() {
	const [requests, setRequests] = useState<FeatureRequest[]>([]);
	const [loaded, setLoaded] = useState(false);
	const [error, setError] = useState<string | null>(null);
	const [title, setTitle] = useState("");
	const [description, setDescription] = useState("");
	const [submitting, setSubmitting] = useState(false);
	const [upvoting, setUpvoting] = useState<number | null>(null);

	function load() {
		fetchRequests()
			.then((r) => {
				setRequests(r);
				setLoaded(true);
			})
			.catch((cause: unknown) => setError(String(cause)));
	}

	useEffect(() => {
		load();
	}, []);

	async function handleSubmit(e: React.FormEvent) {
		e.preventDefault();
		if (!title.trim() || !description.trim()) return;
		setSubmitting(true);
		try {
			const created = await createRequest(title.trim(), description.trim());
			setRequests((prev) =>
				[...prev, created].sort((a, b) =>
					b.votes !== a.votes
						? b.votes - a.votes
						: new Date(b.created_at).getTime() -
							new Date(a.created_at).getTime(),
				),
			);
			setTitle("");
			setDescription("");
		} catch (cause) {
			setError(String(cause));
		} finally {
			setSubmitting(false);
		}
	}

	async function handleUpvote(id: number) {
		setUpvoting(id);
		try {
			const updated = await upvoteRequest(id);
			setRequests((prev) =>
				prev
					.map((r) => (r.id === id ? updated : r))
					.sort((a, b) =>
						b.votes !== a.votes
							? b.votes - a.votes
							: new Date(b.created_at).getTime() -
								new Date(a.created_at).getTime(),
					),
			);
		} catch (cause) {
			setError(String(cause));
		} finally {
			setUpvoting(null);
		}
	}

	return (
		<main className="mx-auto max-w-3xl px-6 py-16">
			<header className="mb-10 flex items-start gap-4">
				<img
					src="/lightbulb-icon.png"
					alt="Lightbulb icon"
					className="mt-1 h-10 w-10 object-contain"
				/>
				<div>
					<h1 className="text-4xl font-semibold tracking-tight">
						What should we build next?
					</h1>
					<p className="mt-3 max-w-prose text-muted-foreground">
						Post your idea, upvote the ones you love, and help us prioritize
						the roadmap.
					</p>
				</div>
			</header>

			<div className="mb-10 grid grid-cols-2 gap-3 overflow-hidden rounded-lg">
				<img
					src="/startup-office-desk.jpg"
					alt="Startup office desk"
					className="h-32 w-full object-cover"
				/>
				<img
					src="/sticky-notes-board.jpg"
					alt="Sticky notes board"
					className="h-32 w-full object-cover"
				/>
			</div>

			{error && (
				<p className="mb-6 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
					Could not reach the API: {error}
				</p>
			)}

			<Card className="mb-10">
				<CardHeader>
					<CardTitle>Submit a feature request</CardTitle>
					<CardDescription>
						Short and sweet — a title and a quick description.
					</CardDescription>
				</CardHeader>
				<CardContent>
					<form onSubmit={handleSubmit} className="space-y-4">
						<div>
							<input
								type="text"
								value={title}
								onChange={(e) => setTitle(e.target.value.slice(0, TITLE_MAX))}
								placeholder="Title (max 80 characters)"
								maxLength={TITLE_MAX}
								required
								className="w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring"
							/>
							<p className="mt-1 text-right text-xs text-muted-foreground">
								{title.length}/{TITLE_MAX}
							</p>
						</div>
						<div>
							<textarea
								value={description}
								onChange={(e) =>
									setDescription(e.target.value.slice(0, DESC_MAX))
								}
								placeholder="Short description (max 280 characters)"
								maxLength={DESC_MAX}
								required
								rows={3}
								className="w-full resize-none rounded-md border border-input bg-transparent px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring"
							/>
							<p className="mt-1 text-right text-xs text-muted-foreground">
								{description.length}/{DESC_MAX}
							</p>
						</div>
						<Button
							type="submit"
							disabled={submitting || !title.trim() || !description.trim()}
						>
							{submitting ? "Submitting…" : "Submit Request"}
						</Button>
					</form>
				</CardContent>
			</Card>

			{loaded && requests.length === 0 ? (
				<div className="rounded-lg border border-dashed p-10 text-center text-muted-foreground">
					Be the first to suggest a feature!
				</div>
			) : (
				<ul className="space-y-4">
					{requests.map((r) => (
						<li key={r.id}>
							<Card>
								<CardContent className="flex items-center justify-between gap-4 py-4">
									<div className="min-w-0">
										<h3 className="font-medium">{r.title}</h3>
										<p className="mt-1 text-sm text-muted-foreground">
											{r.description}
										</p>
									</div>
									<div className="flex shrink-0 flex-col items-center gap-1">
										<Button
											variant="outline"
											onClick={() => handleUpvote(r.id)}
											disabled={upvoting === r.id}
										>
											Upvote ▲
										</Button>
										<span className="text-sm font-semibold">{r.votes}</span>
									</div>
								</CardContent>
							</Card>
						</li>
					))}
				</ul>
			)}

			<footer className="mt-16 border-t pt-6 text-xs text-muted-foreground">
				<p>
					Photo credits: lightbulb icon — Battleofalma / Wikimedia Commons (CC
					BY-SA 4.0); startup office desk — www.Pixel.la Free Stock Photos /
					Wikimedia Commons (CC0); sticky notes board — Judgefloro / Wikimedia
					Commons (CC0).
				</p>
			</footer>
		</main>
	);
}
