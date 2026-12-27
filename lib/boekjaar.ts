// Het jaar waarover de eerstvolgende ledenvergadering gaat.
// Vanaf december is dat het lopende jaar, daarvoor het vorige jaar.
export function standaardControlejaar(nu = new Date()) {
  return (nu.getMonth() === 11 ? nu.getFullYear() : nu.getFullYear() - 1).toString()
}
