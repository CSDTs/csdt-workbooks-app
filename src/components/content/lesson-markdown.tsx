import { useMarkdownContent } from "@/hooks/use-markdown-content";
import Markdown from "react-markdown";

export function LessonMarkdown() {
	const { content } = useMarkdownContent("lesson");
	console.log(content);
	if (!content) return null;
	return (
		<div className="px-4 lg:px-6 py-4 md:py-6">
			<Markdown>{content}</Markdown>
		</div>
	);
}
