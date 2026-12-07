const persianDigits = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'] as const;

type PersianNumber = (typeof persianDigits)[number];

const persianSet = new Set<string>(persianDigits);

function isPersianNumber(x: unknown): x is PersianNumber {
  return typeof x === 'string' && persianSet.has(x);
}

function oneToPersian(num: number | string): string {
  return persianDigits[Number(num)] ?? String(num);
}

function oneToEnglish(pnum: PersianNumber): number {
  switch (pnum) {
    case '۰':
      return 0;
    case '۱':
      return 1;
    case '۲':
      return 2;
    case '۳':
      return 3;
    case '۴':
      return 4;
    case '۵':
      return 5;
    case '۶':
      return 6;
    case '۷':
      return 7;
    case '۸':
      return 8;
    case '۹':
      return 9;
  }
}

export function mapToPersian(num: number | string): string {
  const strNum: string = num.toString();

  return strNum.replace(/[0-9]/g, oneToPersian);
}

export function mapToEnglish(num: string): string {
  return num
    .split('')
    .map((digit) =>
      isPersianNumber(digit) ? String(oneToEnglish(digit)) : digit,
    )
    .join('');
}
