/**
 * Play Store link for a page on this site. Panchang links carry a referrer so
 * Play Console can tell website installs apart, and from which page they came.
 */
export function playLink(app: { id: string; playStoreUrl: string }, page: string): string {
	if (app.id !== 'panchang') return app.playStoreUrl;
	return `${app.playStoreUrl}&referrer=utm_source%3Dwebsite%26utm_campaign%3D${page}`;
}
