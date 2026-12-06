"use strict";

const byId = id => document.getElementById(id);
const units = { Bytes: 1, KB: 1000, MB: 1000000 };
const number = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 6 });
const photoForm = byId("photo-form");
const photoFile = byId("photo-file");
const photoWidth = byId("photo-width");
const photoHeight = byId("photo-height");
const photoFormat = byId("photo-format");
const photoDpi = byId("photo-dpi");
const photoQuality = byId("photo-quality");
const photoStatus = byId("photo-status");
const photoOutput = byId("photo-output");
const photoDownload = byId("photo-download");
const printPhoto = byId("print-photo");
let sourceImage = null;
let outputUrl = "";
let photoRevision = 0;
let fileRevision = 0;

function formatSize(bytes) {
  return `${number.format(bytes)} bytes · ${number.format(bytes / units.KB)} KB · ${number.format(bytes / units.MB)} MB`;
}

function clearOutput() {
  photoRevision += 1;
  if (outputUrl) URL.revokeObjectURL(outputUrl);
  outputUrl = "";
  photoOutput.removeAttribute("src");
  photoOutput.hidden = true;
  photoDownload.removeAttribute("href");
  photoDownload.hidden = true;
  printPhoto.disabled = true;
}

photoFile.addEventListener("change", async () => {
  clearOutput();
  const revision = ++fileRevision;
  sourceImage = null;
  byId("original-size").textContent = "";
  const file = photoFile.files[0];
  photoStatus.textContent = file ? "Reading image…" : "Choose an image to begin.";
  if (!file) return;

  const image = new Image();
  const url = URL.createObjectURL(file);
  try {
    image.src = url;
    await image.decode();
    if (revision !== fileRevision) return;
    sourceImage = image;
    if (!photoWidth.value) photoWidth.value = Math.min(image.naturalWidth, 4096);
    if (!photoHeight.value) photoHeight.value = Math.min(image.naturalHeight, 4096);
    byId("original-size").textContent =
      `Original: ${image.naturalWidth} × ${image.naturalHeight} px · ${formatSize(file.size)}`;
    photoStatus.textContent = "Choose the output settings and generate a preview.";
  } catch {
    if (revision === fileRevision) photoStatus.textContent = "Could not open this image. Try a JPG, PNG or WebP file.";
  } finally {
    URL.revokeObjectURL(url);
  }
});

photoForm.addEventListener("input", event => {
  if (event.target === photoFile) return;
  clearOutput();
  photoQuality.disabled = photoFormat.value === "image/png";
  if (sourceImage) photoStatus.textContent = "Settings changed. Generate a new preview.";
});

photoForm.addEventListener("reset", () => {
  ++fileRevision;
  clearOutput();
  sourceImage = null;
  photoQuality.disabled = false;
  photoStatus.textContent = "Choose an image to begin.";
  byId("original-size").textContent = "";
});

function drawPhoto(image, width, height, fit, angle) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  const swapped = angle % 180 !== 0;
  const rotatedWidth = swapped ? image.naturalHeight : image.naturalWidth;
  const rotatedHeight = swapped ? image.naturalWidth : image.naturalHeight;
  const ratios = [width / rotatedWidth, height / rotatedHeight];
  const scale = fit === "crop" ? Math.max(...ratios) : Math.min(...ratios);
  context.imageSmoothingQuality = "high";
  context.translate(width / 2, height / 2);
  context.rotate(angle * Math.PI / 180);
  const drawWidth = image.naturalWidth * scale;
  const drawHeight = image.naturalHeight * scale;
  context.drawImage(image, -drawWidth / 2, -drawHeight / 2, drawWidth, drawHeight);
  return canvas;
}

function removeEdgeColor(canvas, color, tolerance) {
  const { width, height } = canvas;
  const context = canvas.getContext("2d");
  const pixels = context.getImageData(0, 0, width, height);
  const { data } = pixels;
  const [red, green, blue] = color.slice(1).match(/../g).map(channel => parseInt(channel, 16));
  const maxDistance = 3 * Math.pow(tolerance * 2.55, 2);
  const seen = new Uint8Array(width * height);
  const queue = new Int32Array(seen.length);
  let end = 0;

  function visit(index) {
    if (seen[index]) return;
    seen[index] = 1;
    const offset = index * 4;
    const distance = (data[offset] - red) ** 2
      + (data[offset + 1] - green) ** 2
      + (data[offset + 2] - blue) ** 2;
    if (data[offset + 3] && distance > maxDistance) return;
    data[offset + 3] = 0;
    queue[end++] = index;
  }

  for (let x = 0; x < width; x++) {
    visit(x);
    visit((height - 1) * width + x);
  }
  for (let y = 0; y < height; y++) {
    visit(y * width);
    visit(y * width + width - 1);
  }
  for (let next = 0; next < end; next++) {
    const index = queue[next];
    const column = index % width;
    if (column > 0) visit(index - 1);
    if (column < width - 1) visit(index + 1);
    if (index >= width) visit(index - width);
    if (index < width * (height - 1)) visit(index + width);
  }

  context.putImageData(pixels, 0, 0);
}

function applyBackground(canvas, mode, format) {
  if (mode === "transparent" || mode === "replace") {
    removeEdgeColor(canvas, byId("photo-key").value, byId("photo-tolerance").valueAsNumber);
  }
  if (mode === "replace" || mode === "fill" || format === "image/jpeg") {
    const context = canvas.getContext("2d");
    context.save();
    context.resetTransform();
    context.globalCompositeOperation = "destination-over";
    context.fillStyle = mode === "replace" || mode === "fill" ? byId("photo-fill").value : "#fff";
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.restore();
  }
}

function pngDensityChunk(dpi) {
  const chunk = new Uint8Array(21);
  const view = new DataView(chunk.buffer);
  const pixelsPerMetre = Math.round(dpi / 0.0254);
  view.setUint32(0, 9);
  chunk.set([112, 72, 89, 115], 4); // pHYs
  view.setUint32(8, pixelsPerMetre);
  view.setUint32(12, pixelsPerMetre);
  chunk[16] = 1; // Metres
  let crc = 0xffffffff;
  for (const byte of chunk.subarray(4, 17)) {
    crc ^= byte;
    for (let bit = 0; bit < 8; bit++) {
      crc = (crc >>> 1) ^ ((crc & 1) ? 0xedb88320 : 0);
    }
  }
  view.setUint32(17, crc ^ 0xffffffff);
  return chunk;
}

async function setPhotoDpi(blob, dpi) {
  if (dpi === null) return blob;
  const bytes = new Uint8Array(await blob.arrayBuffer());
  const view = new DataView(bytes.buffer);
  if (blob.type === "image/jpeg") {
    // Canvas JPEGs normally begin with JFIF APP0, where density uses units and two 16-bit values.
    if (view.getUint16(0) !== 0xffd8) throw new Error("Could not write JPG DPI.");
    const jfif = [74, 70, 73, 70, 0];
    if (bytes.length >= 20 && view.getUint16(2) === 0xffe0 &&
        view.getUint16(4) >= 16 && jfif.every((byte, index) => bytes[6 + index] === byte)) {
      bytes[13] = 1; // Inches
      view.setUint16(14, dpi);
      view.setUint16(16, dpi);
      return new Blob([bytes], { type: blob.type });
    }
    const segment = new Uint8Array([255, 224, 0, 16, ...jfif, 1, 2, 1, 0, 0, 0, 0, 0, 0]);
    const header = new DataView(segment.buffer);
    header.setUint16(12, dpi);
    header.setUint16(14, dpi);
    return new Blob([bytes.subarray(0, 2), segment, bytes.subarray(2)], { type: blob.type });
  }

  // PNG stores pixels per metre in a pHYs chunk before the image data.
  if (blob.type !== "image/png" || bytes.length < 33 || view.getUint32(12) !== 0x49484452) {
    throw new Error("Could not write PNG DPI.");
  }
  const parts = [bytes.subarray(0, 33), pngDensityChunk(dpi)];
  let offset = 33;
  while (offset + 12 <= bytes.length) {
    const end = offset + 12 + view.getUint32(offset);
    if (end > bytes.length) break;
    const type = view.getUint32(offset + 4);
    if (type === 0x49444154) {
      parts.push(bytes.subarray(offset));
      return new Blob(parts, { type: blob.type });
    }
    if (type !== 0x70485973) parts.push(bytes.subarray(offset, end));
    offset = end;
  }
  throw new Error("Could not write PNG DPI.");
}
async function encodePhoto(canvas, format, quality, maxBytes, isCurrent, dpi) {
  const encode = value => new Promise((resolve, reject) => {
    canvas.toBlob(blob => {
      if (blob?.type === format) resolve(blob);
      else reject(new Error("This browser could not export the selected format."));
    }, format, value);
  }).then(blob => setPhotoDpi(blob, dpi));

  const preferred = await encode(quality);
  if (maxBytes === null || preferred.size <= maxBytes || format === "image/png" || !isCurrent()) return preferred;

  let low = 0.01;
  let high = quality;
  let best = await encode(low);
  if (best.size > maxBytes) return best;

  for (let attempt = 0; attempt < 8 && isCurrent(); attempt += 1) {
    const midpoint = (low + high) / 2;
    const candidate = await encode(midpoint);
    if (candidate.size <= maxBytes) {
      best = candidate;
      low = midpoint;
    } else {
      high = midpoint;
    }
  }
  return best;
}

photoForm.addEventListener("submit", async event => {
  event.preventDefault();
  if (!sourceImage) {
    photoStatus.textContent = "Choose a readable image first.";
    return;
  }

  clearOutput();
  const revision = photoRevision;
  const isCurrent = () => revision === photoRevision;
  const width = photoWidth.valueAsNumber;
  const height = photoHeight.valueAsNumber;
  const format = photoFormat.value;
  const dpi = photoDpi.value ? photoDpi.valueAsNumber : null;
  const printDensity = dpi === null ? "" : " · " + dpi + " DPI";
  const limit = byId("photo-limit").valueAsNumber;
  const maxBytes = Number.isFinite(limit) ? Math.floor(limit * units[byId("photo-unit").value]) : null;
  photoStatus.textContent = "Generating preview…";
  try {
    if (dpi !== null && format === "image/webp") {
      throw new Error("Choose JPG or PNG to save a custom DPI.");
    }
    const canvas = drawPhoto(sourceImage, width, height, byId("photo-fit").value, Number(byId("photo-rotate").value));
    const background = byId("photo-background").value;
    if (background === "transparent" && format === "image/jpeg") {
      throw new Error("Choose PNG or WebP for a transparent background.");
    }
    applyBackground(canvas, background, format);
    const blob = await encodePhoto(canvas, format, photoQuality.valueAsNumber / 100, maxBytes, isCurrent, dpi);
    if (!isCurrent()) return;
    outputUrl = URL.createObjectURL(blob);
    photoOutput.src = outputUrl;
    photoOutput.hidden = false;

    if (maxBytes !== null && blob.size > maxBytes) {
      photoStatus.textContent = `Output: ${formatSize(blob.size)}. This exceeds your limit. Reduce the dimensions if allowed, or try another permitted format.`;
      return;
    }
    const extension = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" }[format];
    photoDownload.href = outputUrl;
    photoDownload.download = `aks-photo-${width}x${height}.${extension}`;
    photoDownload.hidden = false;
    printPhoto.disabled = false;
    photoStatus.textContent = `Output: ${width} × ${height} px${printDensity} · ${formatSize(blob.size)}`;
  } catch (error) {
    if (isCurrent()) photoStatus.textContent = error.message || "Could not create the image.";
  }
});

function printPreview(kind) {
  document.body.dataset.print = kind;
  window.print();
}

window.addEventListener("afterprint", () => delete document.body.dataset.print);
printPhoto.addEventListener("click", () => printPreview("photo"));

function watchFields(ids, update) {
  ids.forEach(id => byId(id).addEventListener("input", update));
  update();
}

watchFields(["size-value", "size-unit"], () => {
  const input = byId("size-value");
  byId("size-result").textContent = input.value && input.validity.valid
    ? formatSize(input.valueAsNumber * units[byId("size-unit").value])
    : "Enter a valid file size.";
});

let dimensions = null;
const useDimensions = byId("use-dimensions");
watchFields(["convert-width", "convert-height", "convert-unit", "convert-ppi"], () => {
  const width = byId("convert-width");
  const height = byId("convert-height");
  const ppi = byId("convert-ppi");
  const scale = ppi.valueAsNumber / (byId("convert-unit").value === "cm" ? 2.54 : 1);
  dimensions = [width, height, ppi].every(input => input.value && input.validity.valid)
    ? [width, height].map(input => Math.round(input.valueAsNumber * scale))
    : null;
  const usable = dimensions?.every(value => value >= 1 && value <= 4096);
  byId("dimension-result").textContent = dimensions
    ? `${dimensions.map(number.format).join(" × ")} px${usable ? "" : " (editor supports 1–4096 px per side)"}`
    : "Enter valid dimensions and PPI.";
  useDimensions.disabled = !usable;
});
useDimensions.addEventListener("click", () => {
  if (photoFile.files.length && !sourceImage) {
    photoStatus.textContent = "Wait for the image to load, then use the converted dimensions.";
  } else {
    [photoWidth.value, photoHeight.value] = dimensions;
    photoDpi.value = byId("convert-ppi").value;
    photoWidth.dispatchEvent(new Event("input", { bubbles: true }));
  }
  photoWidth.focus();
});

const resumeForm = byId("resume-form");
const resumePrint = byId("resume-print");
const printResume = byId("print-resume");
const downloadResume = byId("download-resume");
const resumeSections = [
  ["summary", "Professional summary"],
  ["experience", "Experience"],
  ["projects", "Projects"],
  ["education", "Education"],
  ["skills", "Skills"],
  ["certificates", "Certifications and achievements"]
];

function updateResume() {
  const data = new FormData(resumeForm);
  const value = key => String(data.get(key) ?? "").trim();
  const contact = ["email", "phone", "city", "portfolio"].map(value).filter(Boolean).join(" · ");
  const lines = [];
  resumePrint.replaceChildren();

  function add(tag, text) {
    if (!text) return;
    const node = document.createElement(tag);
    node.textContent = text;
    resumePrint.append(node);
    lines.push(text);
  }

  add("h2", value("fullName"));
  add("p", value("headline"));
  add("p", contact);
  resumeSections.forEach(([key, title]) => {
    if (!value(key)) return;
    add("h3", title);
    add("p", value(key));
  });

  const empty = lines.length === 0;
  resumePrint.hidden = empty;
  byId("resume-empty").hidden = !empty;
  printResume.disabled = empty;
  downloadResume.disabled = empty;
  return lines.join("\n\n");
}

resumeForm.addEventListener("input", updateResume);
resumeForm.addEventListener("reset", () => setTimeout(updateResume, 0));
printResume.addEventListener("click", () => printPreview("resume"));
downloadResume.addEventListener("click", () => {
  const url = URL.createObjectURL(new Blob([updateResume()], { type: "text/plain;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = "aks-resume.txt";
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
});
updateResume();


function openBackgroundFromLink() {
  if (location.hash === "#background") byId("background").open = true;
}
window.addEventListener("hashchange", openBackgroundFromLink);
openBackgroundFromLink();
