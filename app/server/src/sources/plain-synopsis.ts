const markdownLink = /\[([^\]]*)\]\((?:[^()]|\([^()]*\))*\)/g;

export function plainSynopsis(markdown: string) {
  const kept: string[] = [];
  let droppedBelow = false;
  const lines = markdown
    .replace(/\r/g, '')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/?(?:a|b|i|u|p|em|strong)(?:\s[^<>]*)?\/?>/gi, '')
    .split('\n');
  for (const line of lines.reverse()) {
    const words = line.replace(/[*_#]/g, '').trim();
    if (!words || /^(-\s*){3,}$/.test(words)) {
      kept.push('');
    } else if (
      (/\]\(|https?:\/\//.test(words) &&
        !/[.!?](\s|$)/.test(words.replace(markdownLink, '').replace(/\([^()]*\)|https?:\S+/g, ''))) ||
      (droppedBelow && /:$|^(Official|Original)[\w ]*$/.test(words))
    ) {
      droppedBelow = true;
    } else {
      droppedBelow = false;
      kept.push(line);
    }
  }
  return kept
    .reverse()
    .join('\n')
    .replace(markdownLink, '$1')
    .replace(/^[ \t]*#{1,6}[ \t]*/gm, '')
    .replace(/\*\*|__/g, '')
    .replace(/(?<![\w*])\*(?=[^\s*])([^*\n]*[^\s*])\*(?![\w*])/g, '$1')
    .replace(/[ \t]+$/gm, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}
