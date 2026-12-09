import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import "./editorial/styles.css";

export const metadata: Metadata = {
	title: {
		default: "Editorial · Fábio Maia",
		template: "%s · Editorial",
	},
	description: "Área editorial do blog de Fábio Maia.",
	robots: { index: false, follow: false },
};

type Props = {
	readonly children: ReactNode;
};

export default function RootLayout({ children }: Props): ReactNode {
	return (
		<html lang="pt-PT">
			<body>{children}</body>
		</html>
	);
}
