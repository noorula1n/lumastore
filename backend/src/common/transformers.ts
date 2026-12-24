// PostgreSQL returns NUMERIC columns as strings; the API should return numbers.
export const numericTransformer = {
  to: (value?: number | null) => value,
  from: (value?: string | null) => (value === null || value === undefined ? value : Number(value)),
};

export const money = (n: number): number => Math.round(n * 100) / 100;
