import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'

export default function MarkdownPreview({ markdown }) {
  return (
    <ReactMarkdown
      remarkPlugins={[remarkGfm]}
      components={{
        a: ({ href, children }) => {
          const videoMatch = href?.match(/^https:\/\/www\.youtube-nocookie\.com\/embed\/([A-Za-z0-9_-]{11})$/)
          if (videoMatch) {
            return (
              <div className="markdown-video">
                <iframe
                  src={`https://www.youtube-nocookie.com/embed/${videoMatch[1]}`}
                  title={String(children)}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  allowFullScreen
                />
              </div>
            )
          }

          return <a href={href} target="_blank" rel="noreferrer">{children}</a>
        },
      }}
    >
      {markdown}
    </ReactMarkdown>
  )
}
