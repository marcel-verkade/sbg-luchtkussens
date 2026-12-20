import Link from "next/link";
import { Button } from "@/components/ui/button";
import { nl } from "@/i18n/nl";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-xl px-4 py-24 text-center">
      <h1 className="text-2xl font-semibold">{nl.notFound.title}</h1>
      <p className="mt-2 text-muted-foreground">{nl.notFound.body}</p>
      <Button asChild variant="brand" size="xl" className="mt-6">
        <Link href="/">{nl.brand.home}</Link>
      </Button>
    </div>
  );
}
