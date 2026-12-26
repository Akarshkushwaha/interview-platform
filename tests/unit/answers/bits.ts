import type { Answers } from "./types";

export const answers: Answers = {
  "is-bit-on": (n: number, position: number) => ((n >> position) & 1) === 1,
  "bit-switches": (n: number, position: number) => {
    const mask = 1 << position;
    return [(n >> position) & 1, n | mask, n & ~mask, n ^ mask];
  },
  "odd-without-remainder": (n: number) => (n & 1) === 1,
  "power-of-two": (n: number) => n > 0 && (n & (n - 1)) === 0,
  "turn-on-first-zero": (n: number) => n | (n + 1),
  "swap-without-extra": (a: number, b: number) => {
    a ^= b;
    b ^= a;
    a ^= b;
    return [a, b];
  },
  "divide-by-hand": (dividend: number, divisor: number) => {
    if (dividend === -2147483648 && divisor === -1) return 2147483647;
    const negative = dividend < 0 !== divisor < 0;
    let left = Math.abs(dividend);
    const size = Math.abs(divisor);
    let result = 0;
    while (left >= size) {
      let [part, times] = [size, 1];
      while (part + part <= left) {
        part += part;
        times += times;
      }
      left -= part;
      result += times;
    }
    return negative ? 0 - result : result;
  },
  "count-ones-up-to": (n: number) => {
    let total = 0;
    for (let bit = 1; bit <= n; bit *= 2) {
      const numbers = n + 1;
      total += Math.floor(numbers / (bit * 2)) * bit + Math.max(0, (numbers % (bit * 2)) - bit);
    }
    return total;
  },
  "bit-flips-between": (start: number, goal: number) => {
    let flips = 0;
    for (let diff = start ^ goal; diff !== 0; diff &= diff - 1) flips++;
    return flips;
  },
  "xor-of-range": (left: number, right: number) => {
    // The XOR of 0 to n repeats every four numbers.
    const upTo = (n: number) => (n < 0 ? 0 : [n, 1, n + 1, 0][n % 4]);
    return upTo(right) ^ upTo(left - 1);
  },
  "two-without-partners": (nums: number[]) => {
    const both = nums.reduce((a, b) => a ^ b, 0);
    const different = both & -both;
    let [first, second] = [0, 0];
    for (const n of nums) {
      if (n & different) first ^= n;
      else second ^= n;
    }
    return [first, second];
  },
  "different-prime-factors": (n: number) => {
    const found: number[] = [];
    for (let p = 2; p * p <= n; p++) {
      if (n % p === 0) found.push(p);
      while (n % p === 0) n /= p;
    }
    if (n > 1) found.push(n);
    return found;
  },
  "all-divisors": (n: number) => {
    const small: number[] = [];
    const large: number[] = [];
    for (let d = 1; d * d <= n; d++) {
      if (n % d) continue;
      small.push(d);
      if (d * d !== n) large.unshift(n / d);
    }
    return [...small, ...large];
  },
  "primes-up-to": (n: number) => {
    const crossed = new Array(n + 1).fill(false);
    const primes: number[] = [];
    for (let i = 2; i <= n; i++) {
      if (crossed[i]) continue;
      primes.push(i);
      for (let j = i * i; j <= n; j += i) crossed[j] = true;
    }
    return primes;
  },
  "break-into-primes": (n: number) => {
    const parts: number[] = [];
    for (let p = 2; p * p <= n; p++) {
      while (n % p === 0) {
        parts.push(p);
        n /= p;
      }
    }
    if (n > 1) parts.push(n);
    return parts;
  },
  "power-with-modulus": (base: number, exponent: number, modulus: number) => {
    let result = 1 % modulus;
    let square = base % modulus;
    for (let e = exponent; e > 0; e = Math.floor(e / 2)) {
      if (e % 2) result = (result * square) % modulus;
      square = (square * square) % modulus;
    }
    return result;
  },
  "count-door-codes": (length: number) => {
    const mod = 1000003;
    const power = (base: number, exponent: number) => {
      let result = 1;
      for (let e = exponent; e > 0; e = Math.floor(e / 2)) {
        if (e % 2) result = (result * base) % mod;
        base = (base * base) % mod;
      }
      return result;
    };
    return (power(5, Math.ceil(length / 2)) * power(4, Math.floor(length / 2))) % mod;
  },
  "fibonacci-number": (n: number) => {
    let [current, next] = [0, 1];
    for (let i = 0; i < n; i++) [current, next] = [next, current + next];
    return current;
  },
};
