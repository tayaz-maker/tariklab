import type { ReactNode } from "react";
import { sahne, type Nereye } from "../sahne/sahne";

/** The pages of one app, in the same keys as the piles of the console. */
export function Bolumler<T extends string>({
  bolumler,
  secili,
  sec,
}: {
  bolumler: readonly { id: T; ad: ReactNode }[];
  secili: T;
  sec: (id: T) => void;
}) {
  return (
    <div className="cete-klasor cete-tel-bolum">
      {bolumler.map((b) => (
        <button key={b.id} type="button" aria-pressed={secili === b.id} onClick={() => sec(b.id)}>
          {b.ad}
        </button>
      ))}
    </div>
  );
}

/** Where the city can be seen beside the telephone it looks at what the app is about; under it nobody would see it. */
export function uzaktanBak(nereye: Nereye) {
  if (window.matchMedia("(min-width: 768px), (max-height: 500px)").matches) sahne.bak(nereye);
}
