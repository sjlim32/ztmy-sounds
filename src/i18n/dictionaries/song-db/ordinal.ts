/** 영어 서수 "1st"·"2nd"·"3rd"·"11th" — 일본어·영어 앨범 차수에 쓴다. */
export function englishOrdinal(number: number): string {
  const tens = number % 100;
  const suffix =
    tens >= 11 && tens <= 13
      ? "th"
      : (({ 1: "st", 2: "nd", 3: "rd" } as Record<number, string>)[
          number % 10
        ] ?? "th");
  return `${number}${suffix}`;
}
