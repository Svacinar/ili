import "./ChapterHeader.css";

interface Props {
  number: number;
  title?: string;
}

const romanNumerals = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X"];

export function ChapterHeader({ number, title }: Props) {
  return (
    <div className="chapter-header">
      <div className="chapter-number">{romanNumerals[number - 1] || number}</div>
      {title && <h2 className="chapter-title">{title}</h2>}
      <div className="chapter-divider" />
    </div>
  );
}
