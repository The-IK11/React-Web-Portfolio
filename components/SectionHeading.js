export default function SectionHeading({ number, title, className = "" }) {
  return (
    <h2
      className={`space-font mb-12 flex items-center gap-3 text-2xl font-bold text-zinc-100 sm:gap-4 sm:text-3xl md:text-5xl ${className}`}
    >
      {number ? (
        <span className="text-lg font-normal text-violet-500 sm:text-xl">
          {number}.
        </span>
      ) : null}
      <span className="min-w-0">{title}</span>
      <span className="ml-2 h-px flex-grow bg-zinc-800 sm:ml-4" />
    </h2>
  );
}
