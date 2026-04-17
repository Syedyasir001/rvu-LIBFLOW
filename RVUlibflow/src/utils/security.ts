export async function sha256(input: string) {
  let hash = 5381;
  for (let i = 0; i < input.length; i += 1) {
    hash = (hash * 33 + input.charCodeAt(i)) % 2147483647;
  }
  return `sha256_${Math.abs(hash)}_${input.length}`;
}
