import {
	SidebarGroup,
	SidebarGroupContent,
	SidebarGroupLabel,
	SidebarMenu,
	SidebarMenuButton,
	SidebarMenuItem,
	SidebarMenuSub,
	SidebarMenuSubButton,
	SidebarMenuSubItem,
} from "@/components/ui/sidebar";
import { useUrlParams } from "@/hooks/use-url-params";
import { cn } from "@/lib/utils";
import { useWorkbook } from "@/providers/workbook-provider";
import { IconBook, IconChevronDown, IconChevronRight } from "@tabler/icons-react";
import * as React from "react";
import { useEffect, useState } from "react";

// Helper function to calculate sequential lesson number
function getSequentialLessonNumber(sectionIndex: number, lessonIndex: number, workbook: any): number {
	let lessonNumber = 1;

	// Add lessons from all previous sections
	for (let i = 0; i < sectionIndex; i++) {
		lessonNumber += workbook.sections[i].lessons.length;
	}

	// Add current lesson index (0-based, so we add 1)
	lessonNumber += lessonIndex;

	return lessonNumber;
}

export function NavWorkbook() {
	const { workbook, currentSectionIndex, currentLessonIndex } = useWorkbook();
	const urlParams = useUrlParams();
	const [expandedSections, setExpandedSections] = useState<Set<number>>(new Set([currentSectionIndex]));

	// Update expanded sections when current section changes
	useEffect(() => {
		if (workbook && currentSectionIndex !== undefined && !expandedSections.has(currentSectionIndex)) {
			setExpandedSections((prev) => new Set([...prev, currentSectionIndex]));
		}
	}, [workbook, currentSectionIndex, expandedSections]);

	if (!workbook) {
		return null;
	}

	const toggleSection = (sectionIndex: number) => {
		const newExpanded = new Set(expandedSections);
		if (newExpanded.has(sectionIndex)) {
			newExpanded.delete(sectionIndex);
		} else {
			newExpanded.add(sectionIndex);
		}
		setExpandedSections(newExpanded);
	};

	const createLessonUrl = (sectionIndex: number, lessonIndex: number) => {
		const lessonNumber = getSequentialLessonNumber(sectionIndex, lessonIndex, workbook);
		const params = new URLSearchParams();
		if (urlParams.name) params.set("name", urlParams.name);
		params.set("lesson", lessonNumber.toString());
		return `?${params.toString()}`;
	};

	return (
		<SidebarGroup>
			<SidebarGroupLabel>Workbook: {workbook.title}</SidebarGroupLabel>
			<SidebarGroupContent>
				<SidebarMenu>
					{workbook.sections.map((section, sectionIndex) => {
						const isExpanded = expandedSections.has(sectionIndex);
						const isCurrentSection = sectionIndex === currentSectionIndex;

						return (
							<SidebarMenuItem key={sectionIndex}>
								<SidebarMenuButton
									onClick={() => toggleSection(sectionIndex)}
									className={cn("w-full justify-between", isCurrentSection && "bg-accent text-accent-foreground")}>
									<div className="flex items-center gap-2">
										<IconBook className="h-4 w-4" />
										<span className="truncate">{section.title}</span>
									</div>
									{isExpanded ? <IconChevronDown className="h-4 w-4" /> : <IconChevronRight className="h-4 w-4" />}
								</SidebarMenuButton>

								{isExpanded && (
									<SidebarMenuSub>
										{section.lessons.map((lesson, lessonIndex) => {
											const isCurrentLesson =
												sectionIndex === currentSectionIndex && lessonIndex === currentLessonIndex;
											const lessonUrl = createLessonUrl(sectionIndex, lessonIndex);

											return (
												<SidebarMenuSubItem key={lessonIndex}>
													<SidebarMenuSubButton
														asChild
														className={cn("pl-6", isCurrentLesson && "bg-accent text-accent-foreground font-medium")}>
														<a href={lessonUrl}>
															<span className="truncate">{lesson.title}</span>
														</a>
													</SidebarMenuSubButton>
												</SidebarMenuSubItem>
											);
										})}
									</SidebarMenuSub>
								)}
							</SidebarMenuItem>
						);
					})}
				</SidebarMenu>
			</SidebarGroupContent>
		</SidebarGroup>
	);
}
