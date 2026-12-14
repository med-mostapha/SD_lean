import { Fragment } from "react";
import { C } from "./Lesson";

const ARROW = /([A-Za-z_][\w[\]]*(?:->[\w[\]]+)+)/g;

/** Plain text where "a->b" tokens become inline code that never breaks in the middle. */
function Arrows({ text }: { text: string }) {
  const parts = text.split(ARROW);
  return (
    <>
      {parts.map((p, k) =>
        k % 2 === 1 ? (
          <C key={k}>
            <span className="whitespace-nowrap">{p}</span>
          </C>
        ) : (
          <Fragment key={k}>{p}</Fragment>
        ),
      )}
    </>
  );
}

/** Text with `inline code` between backticks; "P->suiv" tokens are shown as code too. */
export function Rich({ text }: { text: string }) {
  const parts = text.split("`");
  return (
    <>
      {parts.map((p, k) => (k % 2 === 1 ? <C key={k}>{p}</C> : <Arrows key={k} text={p} />))}
    </>
  );
}
