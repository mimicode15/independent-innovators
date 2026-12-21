import ReactMarkdown from "react-markdown";

export default function Markdown({ children }) {
  return (
    <div className="space-y-3 [&_a]:font-bold [&_a]:underline [&_h1]:font-display [&_h1]:text-2xl [&_h1]:font-bold [&_h2]:font-display [&_h2]:text-xl [&_h2]:font-bold [&_h3]:font-bold [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5 [&_blockquote]:border-l-4 [&_blockquote]:border-coral [&_blockquote]:pl-4 [&_code]:rounded [&_code]:bg-mint [&_code]:px-1">
      <ReactMarkdown
        disallowedElements={["img", "iframe", "script"]}
        unwrapDisallowed
        components={{
          a: ({ node, ...props }) => (
            <a {...props} target="_blank" rel="noopener noreferrer nofollow" />
          ),
        }}
      >
        {children}
      </ReactMarkdown>
    </div>
  );
}
