/** Only the search term is shared with Naver. No application answers or GPS are used. */
export function studioQuery(area = ''): string {
 const place = area.replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 120);
 return place ? `${place} 근처 증명사진` : '내 주변 증명사진';
}

export function studioWebUrl(query: string): string {
 return `https://map.naver.com/p/search/${encodeURIComponent(query)}`;
}

export function studioPlaces(events: ReadonlyArray<{place: string; outcome?: string}>): string[] {
 return [...new Set(events.filter(event => !event.outcome).map(event => event.place.trim()).filter(Boolean))];
}
