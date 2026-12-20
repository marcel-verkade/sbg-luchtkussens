import Image from "next/image";
import { nl } from "@/i18n/nl";
import { cn } from "@/lib/utils";

/** Castle photo, linked from sbgverhuur.nl (allowed in next.config `images.remotePatterns`). */
export function CastlePhoto({
  src,
  name,
  sizes,
  className,
  priority = false,
}: {
  src: string;
  name: string;
  sizes: string;
  className?: string;
  priority?: boolean;
}) {
  return (
    <div className={cn("relative aspect-[4/3] overflow-hidden bg-muted", className)}>
      <Image src={src} alt={nl.castle.photoAlt(name)} fill sizes={sizes} priority={priority} className="object-cover" />
    </div>
  );
}
