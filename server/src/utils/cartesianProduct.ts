export const cartesianProduct = <T>(arrays: T[][]): T[][] => {
  if (arrays.length === 0) return [];
  return arrays.reduce(
    (acc, curr) => {
      if (curr.length === 0) return [];
      return acc.flatMap((d) => curr.map((e) => [...d, e]));
    },
    [[]] as T[][]
  );
};
