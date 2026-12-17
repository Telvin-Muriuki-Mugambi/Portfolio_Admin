import '../styles/components/markdown-toolbar.css'

const markdownTools = [
  { label: 'H2', before: '## ', after: '\n', placeholder: 'Heading' },
  { label: 'H3', before: '### ', after: '\n', placeholder: 'Subheading' },
  { label: 'B', before: '**', after: '**', placeholder: 'bold text' },
  { label: 'I', before: '*', after: '*', placeholder: 'italic text' },
  { label: '`Code`', before: '`', after: '`', placeholder: 'code' },
  { label: 'Code Block', before: '```\n', after: '\n```\n', placeholder: 'code' },
  { label: 'Link', before: '[', after: '](https://example.com)', placeholder: 'link text' },
  { label: 'List', linePrefix: '- ', placeholder: 'List item' },
  { label: 'Blockquote', before: '> ', after: '\n', placeholder: 'Quote' },
  { label: '+ Diagram', before: '```mermaid\n', after: '\n```\n', placeholder: 'flowchart TD\n  A[Start] --> B[End]' },
  { label: '+ 16:9 Video', before: '[', after: '](https://www.youtube-nocookie.com/embed/VIDEO_ID)', placeholder: 'Video title' },
]

export default function MarkdownToolbar({ textareaRef, onChange }) {
  function insertMarkdown(tool) {
    const textarea = textareaRef.current
    if (!textarea) return

    const start = textarea.selectionStart
    const end = textarea.selectionEnd
    const selectedText = textarea.value.slice(start, end)
    const content = selectedText || tool.placeholder
    const formattedContent = tool.linePrefix
      ? content.split('\n').map((line) => `${tool.linePrefix}${line}`).join('\n')
      : `${tool.before}${content}${tool.after}`
    const nextValue = `${textarea.value.slice(0, start)}${formattedContent}${textarea.value.slice(end)}`
    const selectionStart = start + (tool.linePrefix ? 0 : tool.before.length)
    const selectionEnd = selectionStart + (tool.linePrefix ? formattedContent.length : content.length)

    onChange(nextValue)
    window.requestAnimationFrame(() => {
      textarea.focus()
      textarea.setSelectionRange(selectionStart, selectionEnd)
    })
  }

  return (
    <div className="markdown-toolbar" aria-label="Formatting tools">
      {markdownTools.map((tool) => (
        <button
          type="button"
          key={tool.label}
          onMouseDown={(event) => event.preventDefault()}
          onClick={() => insertMarkdown(tool)}
        >
          {tool.label}
        </button>
      ))}
    </div>
  )
}
