/** Renders plain text and turns http(s) links into clickable anchors. No HTML is ever injected. */
const URL_RE = /(https?:\/\/[^\s<]+[^\s<.,;:!?)\]'"])/g

export default function Linkified({ text }) {
  // split() with ONE capture group alternates: text, link, text, link...
  return text.split(URL_RE).map((part, i) =>
    i % 2 === 1
      ? <a key={i} href={part} target="_blank" rel="noopener noreferrer" className="break-all font-medium text-signal-dark underline underline-offset-2">{part}</a>
      : part,
  )
}
