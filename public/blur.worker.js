function createGaussianKernel1D(radius, sigma) {
  const kernel = [];
  let sum = 0;
  for (let i = -radius; i <= radius; i++) {
    const g = Math.exp(-(i * i) / (2 * sigma * sigma));
    kernel.push(g);
    sum += g;
  }
  // normalisasi
  return kernel.map((v) => v / sum);
}

function gaussianBlurSeparable(imageData, radius, sigma) {
  const { data, width, height } = imageData;
  const tmp = new Float32Array(data.length); // buffer sementara
  const output = new Uint8ClampedArray(data.length);
  const kernel = createGaussianKernel1D(radius, sigma);

  const getIndex = (x, y) => (y * width + x) * 4;

  // Pass 1: horizontal
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      let r = 0,
        g = 0,
        b = 0,
        a = 0;
      for (let k = -radius; k <= radius; k++) {
        const xx = Math.min(width - 1, Math.max(0, x + k));
        const idx = getIndex(xx, y);
        const w = kernel[k + radius];
        r += data[idx] * w;
        g += data[idx + 1] * w;
        b += data[idx + 2] * w;
        a += data[idx + 3] * w;
      }
      const outIdx = getIndex(x, y);
      tmp[outIdx] = r;
      tmp[outIdx + 1] = g;
      tmp[outIdx + 2] = b;
      tmp[outIdx + 3] = a;
    }
  }

  // Pass 2: vertical
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      let r = 0,
        g = 0,
        b = 0,
        a = 0;
      for (let k = -radius; k <= radius; k++) {
        const yy = Math.min(height - 1, Math.max(0, y + k));
        const idx = getIndex(x, yy);
        const w = kernel[k + radius];
        r += tmp[idx] * w;
        g += tmp[idx + 1] * w;
        b += tmp[idx + 2] * w;
        a += tmp[idx + 3] * w;
      }
      const outIdx = getIndex(x, y);
      output[outIdx] = r;
      output[outIdx + 1] = g;
      output[outIdx + 2] = b;
      output[outIdx + 3] = a;
    }
  }

  return new ImageData(output, width, height);
}

onmessage = function (e) {
  const { imageData, radius, sigma } = e.data;
  const result = gaussianBlurSeparable(imageData, radius, sigma);

  // Hindari overhead clone: langsung transfer buffer output
  postMessage(result, [result.data.buffer]);
};
