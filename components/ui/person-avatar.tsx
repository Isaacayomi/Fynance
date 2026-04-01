import Image from "next/image";

import { getPersonImageSrc } from "@/lib/avatar";
import { cn } from "@/lib/utils";

type PersonAvatarProps = {
  name: string;
  size?: number;
  className?: string;
  priority?: boolean;
};

export function PersonAvatar({
  name,
  size = 40,
  className,
  priority = false,
}: PersonAvatarProps) {
  return (
    <Image
      src={getPersonImageSrc(name)}
      alt={`${name} profile image`}
      width={size}
      height={size}
      priority={priority}
      className={cn("rounded-full object-cover ring-1 ring-black/5", className)}
    />
  );
}
