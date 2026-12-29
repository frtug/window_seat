/** Downloads pictures before the ride so nothing pops in late. Rejects if one cannot load. */
export async function preload(sources: string[], onProgress: (done: number, total: number) => void) {
  const unique = [...new Set(sources)];
  let done = 0;
  onProgress(0, unique.length);
  await Promise.all(
    unique.map(
      (src) =>
        new Promise<void>((resolve, reject) => {
          const image = new Image();
          image.onload = () => {
            onProgress(++done, unique.length);
            resolve();
          };
          image.onerror = () => reject(new Error(`Could not load ${src}`));
          image.src = src;
        }),
    ),
  );
}
