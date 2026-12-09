export const reviewLabels = {
	pending: "Em revisão",
	changes_requested: "Alterações pedidas",
	approved: "Aprovada",
} as const;

const editorialDate = new Intl.DateTimeFormat("pt-PT", {
	dateStyle: "long",
	timeZone: "Europe/Lisbon",
});

export function formatEditorialDate(date: string): string {
	return editorialDate.format(new Date(date));
}
