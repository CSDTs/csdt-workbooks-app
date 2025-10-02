import { AppSidebar } from "@/components/app-sidebar";
import { ChartAreaInteractive } from "@/components/chart-area-interactive";
import { DataTable } from "@/components/data-table";
import { SectionCards } from "@/components/section-cards";
import { SiteHeader } from "@/components/site-header";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";

import { ThemeProvider } from "next-themes";
import { useEffect } from "react";
import { LessonMarkdown } from "./components/content/lesson-markdown";
import { WorkbookClient } from "./components/layout/workbook-client";
import data from "./data/data.json";
import { fetchWorkbookData } from "./data/workbook-data";
import { useUrlParams } from "./hooks/use-url-params";
import { WorkbookProvider, useWorkbook } from "./providers/workbook-provider";

function AppContent() {
	const urlParams = useUrlParams();
	const { setWorkbook, currentLesson } = useWorkbook();
	const workbookData = fetchWorkbookData(urlParams?.name);

	useEffect(() => {
		if (workbookData) {
			setWorkbook(workbookData);
		}
	}, [workbookData, setWorkbook]);

	return (
		<ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
			<WorkbookClient>
				<SidebarProvider
					style={
						{
							"--sidebar-width": "calc(var(--spacing) * 72)",
							"--header-height": "calc(var(--spacing) * 12)",
						} as React.CSSProperties
					}>
					<AppSidebar variant="inset" />
					<SidebarInset>
						<SiteHeader
							title={
								currentLesson?.title ? `${currentLesson?.title} | ${workbookData?.title} ` : (workbookData?.title ?? "")
							}
						/>
						<div className="flex flex-1 flex-col">
							<div className="@container/main flex flex-1 flex-col gap-2">
								{workbookData && (
									<>
										<LessonMarkdown />
									</>
								)}
								<div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6">
									<SectionCards />
									<div className="px-4 lg:px-6">
										<ChartAreaInteractive />
									</div>
									<DataTable data={data} />
								</div>
							</div>
						</div>
					</SidebarInset>
				</SidebarProvider>
			</WorkbookClient>
		</ThemeProvider>
	);
}

function App() {
	const urlParams = useUrlParams();

	return (
		<WorkbookProvider urlParams={urlParams}>
			<AppContent />
		</WorkbookProvider>
	);
}

export default App;
