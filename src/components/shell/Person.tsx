import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { initials } from "@/lib/utils";

export function Person({ name, image }: { name: string; image?: string }) {
  return (
    <span className="inline-flex min-w-0 items-center gap-2">
      <Avatar className="size-6">
        <AvatarImage src={image} alt="" />
        <AvatarFallback className="text-[0.65rem] font-bold">{initials(name)}</AvatarFallback>
      </Avatar>
      <span className="truncate">{name}</span>
    </span>
  );
}
