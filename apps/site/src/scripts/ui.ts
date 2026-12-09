const root = document.documentElement;
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Theme toggle: the initial theme is applied by an inline script in <head>.
for (const button of document.querySelectorAll<HTMLButtonElement>("[data-theme-toggle]")) {
	button.addEventListener("click", () => {
		const dark = root.dataset.theme !== "dark";
		root.dataset.theme = dark ? "dark" : "light";
		try {
			localStorage.setItem("theme", root.dataset.theme);
		} catch {
			// Storage can be unavailable (private mode); the choice then lasts for this visit only.
		}
		button.setAttribute("aria-pressed", String(dark));
	});
	button.setAttribute("aria-pressed", String(root.dataset.theme === "dark"));
}

// Scroll reveal: content stays visible when JavaScript or IntersectionObserver is missing.
const revealable = document.querySelectorAll<HTMLElement>("[data-reveal]");
if (reduceMotion || !("IntersectionObserver" in window)) {
	for (const element of revealable) element.classList.add("is-visible");
} else {
	const observer = new IntersectionObserver(
		(entries) => {
			for (const entry of entries) {
				if (!entry.isIntersecting) continue;
				entry.target.classList.add("is-visible");
				observer.unobserve(entry.target);
			}
		},
		{ rootMargin: "0px 0px -8% 0px", threshold: 0.08 },
	);
	for (const element of revealable) observer.observe(element);
}

// Pointer spotlight on cards.
if (!reduceMotion) {
	for (const card of document.querySelectorAll<HTMLElement>("[data-spotlight]")) {
		card.addEventListener("pointermove", (event) => {
			const rect = card.getBoundingClientRect();
			card.style.setProperty("--mx", `${event.clientX - rect.left}px`);
			card.style.setProperty("--my", `${event.clientY - rect.top}px`);
		});
	}
}

// Reading progress on article pages.
const progress = document.querySelector<HTMLElement>("[data-progress]");
const article = document.querySelector<HTMLElement>("[data-article]");
if (progress && article) {
	let frame = 0;
	const update = () => {
		frame = 0;
		const rect = article.getBoundingClientRect();
		const total = rect.height - window.innerHeight * 0.6;
		const ratio = total > 0 ? Math.min(1, Math.max(0, -rect.top / total)) : 1;
		progress.style.transform = `scaleX(${ratio})`;
	};
	const schedule = () => {
		if (!frame) frame = requestAnimationFrame(update);
	};
	window.addEventListener("scroll", schedule, { passive: true });
	window.addEventListener("resize", schedule);
	update();
}

// Gentle 3D tilt on the hero console (fine pointers only).
if (!reduceMotion && window.matchMedia("(pointer: fine)").matches) {
	for (const wrap of document.querySelectorAll<HTMLElement>("[data-tilt]")) {
		wrap.addEventListener("pointermove", (event) => {
			const rect = wrap.getBoundingClientRect();
			const x = (event.clientX - rect.left) / rect.width - 0.5;
			const y = (event.clientY - rect.top) / rect.height - 0.5;
			wrap.style.setProperty("--rx", `${(-y * 6).toFixed(2)}deg`);
			wrap.style.setProperty("--ry", `${(x * 8).toFixed(2)}deg`);
		});
		wrap.addEventListener("pointerleave", () => {
			wrap.style.setProperty("--rx", "0deg");
			wrap.style.setProperty("--ry", "0deg");
		});
	}
}
