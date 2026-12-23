export function SparkBars({ values, className = "" }: { values: number[]; className?: string }) {
  const max = Math.max(...values);

  return (
    <div aria-hidden className={`flex items-end gap-px ${className}`}>
      {values.map((value, index) => (
        <span
          key={index}
          className={`skyline-bar min-h-px flex-1 rounded-t-xs bg-series-1 ${index === values.length - 1 ? "" : "opacity-35"}`}
          style={{ height: `${(value / max) * 100}%` }}
        />
      ))}
    </div>
  );
}
