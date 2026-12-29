/** The map has the 48 historic wilayas; the 10 created in 2019-2021 are drawn inside their parent. */
export const PARENT: Record<number, number> = { 49: 1, 50: 1, 51: 7, 52: 8, 53: 11, 54: 11, 55: 30, 56: 33, 57: 39, 58: 47 };

export const regionOf = (code: number) => PARENT[code] ?? code;
