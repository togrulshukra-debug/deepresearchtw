import Link from "next/link";

export function Footer() {
  return (
    <footer className="border-t mt-16">
      <div className="container flex flex-col gap-2 py-6 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
        <p>
          Product DeepResearch Agent · MVP. Recommendations are research
          summaries, not professional advice.
        </p>
        <p className="flex items-center gap-3">
          <Link href="/" className="hover:text-foreground">
            Home
          </Link>
          <Link href="/saved" className="hover:text-foreground">
            Saved
          </Link>
        </p>
      </div>
    </footer>
  );
}
