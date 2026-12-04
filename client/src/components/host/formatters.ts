export const formatShortRupiah = (amount: number): string => {
  const sign = amount < 0 ? "-" : "";
  const abs = Math.abs(amount);
  if (abs >= 1000000) {
    const jt = abs / 1000000;
    return `${sign}Rp ${jt % 1 === 0 ? jt : jt.toFixed(1)}jt`;
  }
  if (abs >= 1000) {
    const rb = abs / 1000;
    return `${sign}Rp ${rb % 1 === 0 ? rb : rb.toFixed(0)}rb`;
  }
  return `${sign}Rp ${abs}`;
};
