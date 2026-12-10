/**
 * Where the API lives.
 *
 * The Blueprint sets VITE_API_HOST with `fromService` and `envVarKey:
 * RENDER_EXTERNAL_HOSTNAME`. The value is the public hostname of the API, for
 * example "feature-board-api.onrender.com". It is not a URL, so this code adds
 * the scheme. Do not use `property: host`: that is a name on the private
 * network, and a browser cannot connect to it. Vite writes the value into the
 * bundle at build time, because a static site has no server to supply it later.
 *
 * The fallback matters: the sandbox builds this without VITE_API_HOST set, and
 * without a default the bundle would contain "https://undefined" and still
 * build clean.
 */
const host = import.meta.env.VITE_API_HOST;

export const API_BASE = host ? `https://${host}` : "http://127.0.0.1:3000";

export interface FeatureRequest {
	id: number;
	title: string;
	description: string;
	votes: number;
	created_at: string;
}

export async function fetchRequests(): Promise<FeatureRequest[]> {
	const response = await fetch(`${API_BASE}/api/requests`);
	if (!response.ok) throw new Error(`API responded ${response.status}`);
	const body = (await response.json()) as { requests: FeatureRequest[] };
	return body.requests;
}

export async function createRequest(
	title: string,
	description: string,
): Promise<FeatureRequest> {
	const response = await fetch(`${API_BASE}/api/requests`, {
		method: "POST",
		headers: { "Content-Type": "application/json" },
		body: JSON.stringify({ title, description }),
	});
	if (!response.ok) throw new Error(`API responded ${response.status}`);
	const body = (await response.json()) as { request: FeatureRequest };
	return body.request;
}

export async function upvoteRequest(id: number): Promise<FeatureRequest> {
	const response = await fetch(`${API_BASE}/api/requests/${id}/upvote`, {
		method: "POST",
	});
	if (!response.ok) throw new Error(`API responded ${response.status}`);
	const body = (await response.json()) as { request: FeatureRequest };
	return body.request;
}
