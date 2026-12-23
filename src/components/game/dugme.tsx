import { forwardRef, type ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export interface DugmeProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** boya: sprayed in the player's colour, the one thing to do here; cizgi: outlined; duz: over the city. */
  tur?: "boya" | "cizgi" | "tehlike" | "duz";
  secili?: boolean;
}

export const Dugme = forwardRef<HTMLButtonElement, DugmeProps>(function Dugme(
  { tur = "boya", secili, className, type = "button", ...rest },
  ref,
) {
  return (
    <button
      ref={ref}
      type={type}
      className={cn("cete-dugme", `is-${tur}`, secili && "is-secili", className)}
      {...rest}
    />
  );
});
