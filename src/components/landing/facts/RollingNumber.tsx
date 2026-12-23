import type { CSSProperties } from "react";

const DIGITS = Array.from({ length: 10 }, (_, digit) => digit);

export function RollingNumber({ value, isShown }: { value: string; isShown: boolean }) {
  return (
    <>
      <span className="sr-only">{value}</span>
      <span aria-hidden className="inline-flex">
        {value.split("").map((character, index) =>
          /\d/.test(character) ? (
            <span key={index} className="rolling-digit">
              <span style={{ "--digit": isShown ? character : 0, "--order": index } as CSSProperties}>
                {DIGITS.map((digit) => (
                  <span key={digit}>{digit}</span>
                ))}
              </span>
            </span>
          ) : (
            <span key={index}>{character}</span>
          ),
        )}
      </span>
    </>
  );
}
