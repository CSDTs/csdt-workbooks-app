import { KeepinItRealData } from "./aikr/main";

export type Workbook = {
	title: string;
	prefix: string;
	sections: Section[];
};

export type Section = {
	title: string;
	lessons: Lesson[];
};

export type Lesson = {
	title: string;
	content: string[];
	points: number;
	application?: string;
	slide?: string;
};

export const fetchWorkbookData = (workbookUrlParam: string) => {
	const workbooks: Record<string, unknown> = {
		"aikr-main": KeepinItRealData,
	};
	const workbookData = workbooks[workbookUrlParam];
	return workbookData as Workbook;
};
