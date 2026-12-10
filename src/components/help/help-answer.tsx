import { Fragment, type ReactNode } from 'react';

/**
 * Renders a help answer: paragraphs, "- " bullet lists, **bold** and email addresses as links.
 * Builds React nodes (no HTML injection), so admins can't break the page with markup.
 */
function inline(text: string, keyBase: string): ReactNode[] {
  const out: ReactNode[] = [];
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  parts.forEach((part, i) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      out.push(<strong key={`${keyBase}-b${i}`}>{part.slice(2, -2)}</strong>);
      return;
    }
    const bits = part.split(/([a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,})/gi);
    bits.forEach((bit, j) => {
      if (/^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/i.test(bit)) {
        out.push(
          <a key={`${keyBase}-e${i}-${j}`} href={`mailto:${bit}`} className="text-navy underline">
            {bit}
          </a>,
        );
      } else if (bit) {
        out.push(<Fragment key={`${keyBase}-t${i}-${j}`}>{bit}</Fragment>);
      }
    });
  });
  return out;
}

export function HelpAnswer({ text }: { text: string }) {
  const blocks = text.split(/\n{2,}/);
  return (
    <div className="space-y-3 text-sm leading-relaxed text-charcoal">
      {blocks.map((block, bi) => {
        const lines = block.split('\n');
        const nodes: ReactNode[] = [];
        let list: string[] = [];
        const flushList = (k: string) => {
          if (list.length) {
            nodes.push(
              <ul key={k} className="list-disc space-y-1 pl-5">
                {list.map((l, li) => <li key={li}>{inline(l, `${k}-${li}`)}</li>)}
              </ul>,
            );
            list = [];
          }
        };
        lines.forEach((line, li) => {
          if (line.startsWith('- ')) list.push(line.slice(2));
          else {
            flushList(`${bi}-l${li}`);
            nodes.push(<p key={`${bi}-p${li}`}>{inline(line, `${bi}-${li}`)}</p>);
          }
        });
        flushList(`${bi}-end`);
        return <Fragment key={bi}>{nodes}</Fragment>;
      })}
    </div>
  );
}
