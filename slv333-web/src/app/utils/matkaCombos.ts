/**
 * Matka Panna & Motor combination helpers (0 treated as 10 in Matka sorting).
 */
const matkaVal = (d: number) => (d === 0 ? 10 : d);

const sortMatkaDigits = (digits: number[]): number[] =>
  [...digits].sort((a, b) => matkaVal(a) - matkaVal(b));

export function getSinglePannasForDigit(ank: number): string[] {
  const res: string[] = [];
  const pool = [1, 2, 3, 4, 5, 6, 7, 8, 9, 0];
  for (let i = 0; i < pool.length; i += 1) {
    for (let j = i + 1; j < pool.length; j += 1) {
      for (let k = j + 1; k < pool.length; k += 1) {
        const a = pool[i];
        const b = pool[j];
        const c = pool[k];
        if ((a + b + c) % 10 === ank) {
          res.push(`${a}${b}${c}`);
        }
      }
    }
  }
  return res;
}

export function getDoublePannasForDigit(ank: number): string[] {
  const res: string[] = [];
  const pool = [1, 2, 3, 4, 5, 6, 7, 8, 9, 0];
  for (let i = 0; i < pool.length; i += 1) {
    for (let j = i; j < pool.length; j += 1) {
      for (let k = j; k < pool.length; k += 1) {
        const a = pool[i];
        const b = pool[j];
        const c = pool[k];
        const isDouble = (a === b && b !== c) || (b === c && a !== b);
        if (isDouble && (a + b + c) % 10 === ank) {
          res.push(`${a}${b}${c}`);
        }
      }
    }
  }
  return res;
}

export function generateSpMotor(rawDigits: string): string[] {
  const unique = sortMatkaDigits(
    Array.from(new Set(rawDigits.replace(/\D/g, '').split('').map(Number)))
  );
  if (unique.length < 3) return [];
  const res: string[] = [];
  for (let i = 0; i < unique.length; i += 1) {
    for (let j = i + 1; j < unique.length; j += 1) {
      for (let k = j + 1; k < unique.length; k += 1) {
        res.push(`${unique[i]}${unique[j]}${unique[k]}`);
      }
    }
  }
  return res;
}

export function generateDpMotor(rawDigits: string): string[] {
  const unique = sortMatkaDigits(
    Array.from(new Set(rawDigits.replace(/\D/g, '').split('').map(Number)))
  );
  if (unique.length < 2) return [];
  const res: string[] = [];
  for (let i = 0; i < unique.length; i += 1) {
    for (let j = i + 1; j < unique.length; j += 1) {
      const a = unique[i];
      const b = unique[j];
      res.push(`${a}${a}${b}`);
      res.push(`${a}${b}${b}`);
    }
  }
  return res;
}
