import type { Lesson, Section, Workbook } from "@/data/workbook-data";
import { createContext, type ReactNode, useContext, useEffect, useMemo, useState } from "react";

/* eslint-disable @typescript-eslint/no-explicit-any */
type WorkbookSettings = {
	[key: string]: any;
};

type WorkbookContextType = {
	workbook: Workbook | null;
	setWorkbook: (workbook: Workbook | null) => void;
	currentSection: Section | null | undefined;
	currentSectionIndex: number;
	setCurrentSection: (sectionIdx: number) => void;
	currentLesson: Lesson | null | undefined;
	currentLessonIndex: number;
	setCurrentLesson: (lessonIdx: number) => void;
	nextLesson: () => void;
	prevLesson: () => void;
	currentLessonContent: { [key: string]: string } | null | undefined;
	settings: WorkbookSettings;
	setSettings: (settings: WorkbookSettings) => void;
};

const WorkbookContext = createContext<WorkbookContextType | undefined>(undefined);

const STORAGE_URL = "https://csdt-media-s3.s3.us-east-2.amazonaws.com/tutorials/assets/";

// Helper function to convert sequential lesson number to section and lesson indices
function getSectionAndLessonIndices(
	sequentialLessonNumber: number,
	workbook: Workbook
): { sectionIndex: number; lessonIndex: number } | null {
	if (!workbook || sequentialLessonNumber < 1) return null;

	let currentLessonNumber = 1;

	for (let sectionIndex = 0; sectionIndex < workbook.sections.length; sectionIndex++) {
		const section = workbook.sections[sectionIndex];

		for (let lessonIndex = 0; lessonIndex < section.lessons.length; lessonIndex++) {
			if (currentLessonNumber === sequentialLessonNumber) {
				return { sectionIndex, lessonIndex };
			}
			currentLessonNumber++;
		}
	}

	return null;
}

function prefixWorkbookContent(type: string, workbook: Workbook, lesson: Lesson) {
	const prefix = workbook.prefix.endsWith("/") ? workbook.prefix : `${workbook.prefix}/`;
	const lessonSlug = lesson.title
		.toLowerCase()
		.replace(/[^a-z0-9]+/g, "-")
		.replace(/^-+|-+$/g, "");

	if (type === "slide" && lesson.slide) {
		return `${STORAGE_URL}${prefix}${lesson.slide}.md`;
	}
	if (type === "application" && lesson.application) {
		return `${STORAGE_URL}${prefix}${lesson.application}.md`;
	}
	// fallback: /assets/{prefix}/{lesson-title-kebab}/{type}.md
	return `${STORAGE_URL}${prefix}${lessonSlug}/${type}.md`;
}

function getLessonContent(
	lesson: Lesson | null | undefined,
	workbook: Workbook | null
): { [key: string]: string } | null {
	if (!lesson || !workbook) return null;
	const contentObj: { [key: string]: string } = {};
	if (lesson.content && Array.isArray(lesson.content)) {
		for (const type of lesson.content) {
			contentObj[type] = prefixWorkbookContent(type, workbook, lesson);
		}
	}
	return Object.keys(contentObj).length > 0 ? contentObj : null;
}

export const WorkbookProvider = ({
	children,
	urlParams,
}: {
	children: ReactNode;
	urlParams?: Record<string, string>;
}) => {
	const [workbook, setWorkbook] = useState<Workbook | null>(null);
	const [currentSectionIndex, setCurrentSectionIndex] = useState<number>(0);
	const [currentLessonIndex, setCurrentLessonIndex] = useState<number>(0);
	const [settings, setSettings] = useState<WorkbookSettings>({});

	const currentSection = useMemo(
		() => (workbook ? workbook.sections[currentSectionIndex] : null),
		[workbook, currentSectionIndex]
	);

	const currentLesson = useMemo(
		() => (currentSection ? currentSection.lessons[currentLessonIndex] : null),
		[currentSection, currentLessonIndex]
	);

	const currentLessonContent = useMemo(() => getLessonContent(currentLesson, workbook), [currentLesson, workbook]);

	// Handle lesson URL parameter
	useEffect(() => {
		if (workbook && urlParams?.lesson) {
			const lessonNumber = parseInt(urlParams.lesson, 10);
			if (!isNaN(lessonNumber)) {
				const indices = getSectionAndLessonIndices(lessonNumber, workbook);
				if (indices) {
					setCurrentSectionIndex(indices.sectionIndex);
					setCurrentLessonIndex(indices.lessonIndex);
				}
			}
		}
	}, [workbook, urlParams?.lesson]);

	const setCurrentSection = (sectionIdx: number) => {
		setCurrentSectionIndex(sectionIdx);
		setCurrentLessonIndex(0);
	};

	const setCurrentLesson = (lessonIdx: number) => {
		setCurrentLessonIndex(lessonIdx);
	};

	const nextLesson = () => {
		if (!currentSection) return;
		if (currentLessonIndex < currentSection.lessons.length - 1) {
			setCurrentLessonIndex(currentLessonIndex + 1);
		} else if (workbook && currentSectionIndex < workbook.sections.length - 1) {
			setCurrentSectionIndex(currentSectionIndex + 1);
			setCurrentLessonIndex(0);
		}
	};

	const prevLesson = () => {
		if (currentLessonIndex > 0) {
			setCurrentLessonIndex(currentLessonIndex - 1);
		} else if (currentSectionIndex > 0 && workbook) {
			const prevSectionIdx = currentSectionIndex - 1;
			const prevSection = workbook.sections[prevSectionIdx];
			setCurrentSectionIndex(prevSectionIdx);
			setCurrentLessonIndex(prevSection.lessons.length - 1);
		}
	};

	return (
		<WorkbookContext.Provider
			value={{
				workbook,
				setWorkbook,
				currentSection,
				currentSectionIndex,
				setCurrentSection,
				currentLesson,
				currentLessonIndex,
				setCurrentLesson,
				nextLesson,
				prevLesson,
				currentLessonContent,
				settings,
				setSettings,
			}}>
			{children}
		</WorkbookContext.Provider>
	);
};

// eslint-disable-next-line react-refresh/only-export-components
export const useWorkbook = () => {
	const context = useContext(WorkbookContext);
	if (context === undefined) {
		throw new Error("useWorkbook must be used within a WorkbookProvider");
	}
	return context;
};
