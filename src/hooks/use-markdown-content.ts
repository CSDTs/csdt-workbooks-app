/* eslint-disable @typescript-eslint/no-explicit-any */
import { useWorkbook } from "@/providers/workbook-provider";
import axios from "axios";
import { useEffect, useState } from "react";

// Helper function to calculate the sequential lesson number across all sections
function getSequentialLessonNumber(currentSectionIndex: number, currentLessonIndex: number, workbook: any): number {
	let lessonNumber = 1;

	// Add lessons from all previous sections
	for (let i = 0; i < currentSectionIndex; i++) {
		lessonNumber += workbook.sections[i].lessons.length;
	}

	// Add current lesson index (0-based, so we add 1)
	lessonNumber += currentLessonIndex;

	return lessonNumber;
}

export const useMarkdownContent = (contentType: "description" | "nextSteps" | "lesson" = "description") => {
	const { currentLessonContent, workbook, currentSectionIndex, currentLessonIndex } = useWorkbook();
	const [content, setContent] = useState<any>("");
	const [header, setHeader] = useState<any>("");

	useEffect(() => {
		// Handle lesson-level markdown with sequential numbering
		if (contentType === "lesson" && workbook && currentSectionIndex !== undefined && currentLessonIndex !== undefined) {
			const lessonNumber = getSequentialLessonNumber(currentSectionIndex, currentLessonIndex, workbook);
			const markdownPath = `/assets/${workbook.prefix}/main-${lessonNumber}.md`;

			axios
				.get(markdownPath)
				.then((res) => {
					const markdownText = res.data;

					// Extract H1 header from markdown
					const h1Match = markdownText.match(/^#\s+(.+)$/m);
					if (h1Match) {
						setHeader(h1Match[1]);
						// Remove the H1 line from content
						const contentWithoutH1 = markdownText.replace(/^#\s+.+$/m, "").trim();
						setContent(contentWithoutH1);
					} else {
						setHeader("");
						setContent(markdownText);
					}
				})
				.catch((error) => {
					console.error(`Failed to load lesson markdown (main-${lessonNumber}.md):`, error);
					setContent("");
					setHeader("");
				});
			return;
		}

		// Handle workbook-level markdown (like main-1.md for aikr-main intro)
		if (contentType === "description" && workbook && currentSectionIndex === 0 && currentLessonIndex === 0) {
			const markdownPath = `/assets/${workbook.prefix}/main-1.md`;
			axios
				.get(markdownPath)
				.then((res) => {
					const markdownText = res.data;

					// Extract H1 header from markdown
					const h1Match = markdownText.match(/^#\s+(.+)$/m);
					if (h1Match) {
						setHeader(h1Match[1]);
						// Remove the H1 line from content
						const contentWithoutH1 = markdownText.replace(/^#\s+.+$/m, "").trim();
						setContent(contentWithoutH1);
					} else {
						setHeader("");
						setContent(markdownText);
					}
				})
				.catch((error) => {
					console.error("Failed to load workbook intro markdown:", error);
					setContent("");
					setHeader("");
				});
			return;
		}

		// Handle other lesson content types (fallback to original system)
		if (!currentLessonContent?.[contentType]) return;
		axios.get(currentLessonContent?.[contentType]).then((res) => {
			const markdownText = res.data;

			// Extract H1 header from markdown
			const h1Match = markdownText.match(/^#\s+(.+)$/m);
			if (h1Match) {
				setHeader(h1Match[1]);
				// Remove the H1 line from content
				const contentWithoutH1 = markdownText.replace(/^#\s+.+$/m, "").trim();
				setContent(contentWithoutH1);
			} else {
				setHeader("");
				setContent(markdownText);
			}
		});
	}, [currentLessonContent, contentType, workbook, currentSectionIndex, currentLessonIndex]);

	return { content, header };
};
