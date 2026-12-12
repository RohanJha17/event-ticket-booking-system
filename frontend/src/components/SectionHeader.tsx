interface SectionHeaderProps {
  badge: string;
  titleTop: string;
  titleAccent: string;
  description: string;
}

/**
 * Editorial section header with numbered badge, bold uppercase title,
 * italic serif gold accent, and right-aligned description.
 */
export function SectionHeader({
  badge,
  titleTop,
  titleAccent,
  description,
}: SectionHeaderProps) {
  return (
    <div className="space-y-4">
      <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#171A18] border border-[#2A2D2B] text-[11px] font-mono uppercase tracking-[0.14em] text-[#92938D]">
        <span className="w-1.5 h-1.5 rounded-full bg-[#E8BD59]" />
        <span>{badge}</span>
      </div>

      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <h2 className="text-3xl sm:text-4xl font-extrabold uppercase tracking-tight text-[#F7F5EF] leading-[1.05]">
          {titleTop}
          <span
            className="block normal-case italic font-semibold text-[#E8BD59] mt-0.5 tracking-normal"
            style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
          >
            {titleAccent}
          </span>
        </h2>

        <p className="text-xs sm:text-sm text-[#92938D] md:text-right max-w-xs leading-relaxed">
          {description}
        </p>
      </div>
    </div>
  );
}
