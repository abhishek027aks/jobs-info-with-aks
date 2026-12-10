"use strict";

const scripts = new Map();

function loadToolScript(url) {
  if (!scripts.has(url)) {
    scripts.set(url, new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = url;
      script.onload = resolve;
      script.onerror = () => {
        scripts.delete(url);
        script.remove();
        reject(new Error("Could not load the tool. Check your connection and retry."));
      };
      document.head.append(script);
    }));
  }
  return scripts.get(url);
}

function downloadToolFile(blob, name) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function getPageOrder(value, total) {
  if (!value.trim()) return Array.from({ length: total }, (_, index) => index);
  const result = [];
  for (const group of value.split(",")) {
    const match = group.trim().match(/^(\d+)(?:\s*[-–]\s*(\d+))?$/);
    if (!match) throw new Error("Use page numbers or ascending ranges, separated by commas.");
    const first = Number(match[1]);
    const last = Number(match[2] ?? match[1]);
    if (first < 1 || last < first || last > total) {
      throw new Error(`Page range must be between 1 and ${total}.`);
    }
    if (result.length + last - first + 1 > 1000) throw new Error("Select up to 1,000 pages per file.");
    for (let page = first; page <= last; page++) result.push(page - 1);
  }
  return result;
}

const pdfInput = byId("pdf-files");
const pdfList = byId("pdf-list");
const pdfStatus = byId("pdf-status");
const pdfSave = byId("pdf-save");
const pdfOpen = byId("pdf-open");
let pdfFiles = [];
let editedPdf = "";

function clearPdfOutput() {
  if (editedPdf) URL.revokeObjectURL(editedPdf);
  editedPdf = "";
  pdfOpen.disabled = true;
  pdfStatus.textContent = "";
}

function renderPdfFiles() {
  pdfList.replaceChildren(...pdfFiles.map((item, index) => {
    const row = document.createElement("div");
    row.className = "pdf-row";
    const title = document.createElement("strong");
    title.textContent = item.file.name;
    const label = document.createElement("label");
    label.textContent = `Pages for file ${index + 1} (blank keeps all)`;
    const input = document.createElement("input");
    input.placeholder = "e.g. 3, 1-2";
    input.value = item.pages;
    input.addEventListener("input", () => {
      item.pages = input.value;
      clearPdfOutput();
    });
    label.append(input);
    if (["image/jpeg","image/png"].includes(item.file.type)) label.hidden = true;
    const actions = document.createElement("div");
    actions.className = "tool-actions";
    for (const [direction, text] of [[-1, "Up"], [1, "Down"]]) {
      const button = document.createElement("button");
      const target = index + direction;
      button.type = "button";
      button.className = "outline";
      button.textContent = text;
      button.setAttribute("aria-label", `Move ${item.file.name} ${text.toLowerCase()}`);
      button.disabled = target < 0 || target >= pdfFiles.length;
      button.addEventListener("click", () => {
        [pdfFiles[index], pdfFiles[target]] = [pdfFiles[target], pdfFiles[index]];
        renderPdfFiles();
        clearPdfOutput();
        pdfList.children[target].querySelector("input").focus();
      });
      actions.append(button);
    }
    row.append(title, label, actions);
    return row;
  }));
}

pdfInput.addEventListener("change", () => {
  pdfFiles = Array.from(pdfInput.files, file => ({ file, pages: "" }));
  clearPdfOutput();
  renderPdfFiles();
});

byId("pdf-form").addEventListener("submit", async event => {
  event.preventDefault();
  if (!pdfFiles.length || pdfSave.disabled) return;
  clearPdfOutput();
  const controls = [pdfInput, pdfSave, ...pdfList.querySelectorAll(":is(input,button):enabled")];
  controls.forEach(control => { control.disabled = true; });
  pdfStatus.textContent = "Preparing PDF…";
  try {
    await loadToolScript("https://cdn.jsdelivr.net/npm/pdf-lib@1.17.1/dist/pdf-lib.min.js");
    const output = await PDFLib.PDFDocument.create();
    for (const { file, pages } of pdfFiles) {
      if (["image/jpeg", "image/png"].includes(file.type)) {
        const image = await (file.type === "image/jpeg" ? output.embedJpg(await file.arrayBuffer()) : output.embedPng(await file.arrayBuffer()));
        const scale = Math.min(1, 547 / image.width, 794 / image.height);
        const width = image.width * scale;
        const height = image.height * scale;
        const page = output.addPage([595, 842]);
        page.drawImage(image, { x: (595-width)/2, y: (842-height)/2, width, height });
        continue;
      }
      let source;
      try {
        source = await PDFLib.PDFDocument.load(await file.arrayBuffer());
      } catch {
        throw new Error(`Could not open ${file.name}. Choose a readable, unencrypted PDF.`);
      }
      const order = getPageOrder(pages, source.getPageCount());
      for (const page of await output.copyPages(source, order)) output.addPage(page);
    }
    if (!output.getPageCount()) throw new Error("Choose at least one page.");
    const blob = new Blob([await output.save()], { type: "application/pdf" });
    editedPdf = URL.createObjectURL(blob);
    pdfOpen.disabled = false;
    downloadToolFile(blob, "aks-edited.pdf");
    pdfStatus.textContent = `Exported ${output.getPageCount()} page(s) · ${formatSize(blob.size)}`;
  } catch (error) {
    pdfStatus.textContent = error.message || "Could not export this PDF.";
  } finally {
    controls.forEach(control => { control.disabled = false; });
  }
});
pdfOpen.addEventListener("click", () => {
  if (editedPdf) window.open(editedPdf, "_blank", "noopener");
});

const ocrText = byId("ocr-text");
const ocrStatus = byId("ocr-status");
const ocrExportStatus = byId("ocr-export-status");
const ocrRun = byId("ocr-run");
const ocrInput = byId("ocr-file");
const ocrLanguage = byId("ocr-language");
const ocrDownload = byId("ocr-download");
const ocrCopy = byId("ocr-copy");

function updateOcrExport() {
  ocrDownload.disabled = !ocrText.value.trim();
  ocrCopy.disabled = ocrDownload.disabled;
  ocrExportStatus.textContent = "";
}

ocrText.addEventListener("input", updateOcrExport);
byId("ocr-form").addEventListener("submit", async event => {
  event.preventDefault();
  const file = ocrInput.files[0];
  if (!file || ocrRun.disabled) return;
  const controls = [ocrInput, ocrLanguage, ocrRun];
  controls.forEach(control => { control.disabled = true; });
  ocrText.readOnly = true;
  ocrStatus.textContent = "Loading text recognition…";
  let worker;
  try {
    await loadToolScript("https://cdn.jsdelivr.net/npm/tesseract.js@6.0.1/dist/tesseract.min.js");
    worker = await Tesseract.createWorker(ocrLanguage.value.split("+"), 1, {
      logger: update => {
        if (update.status === "recognizing text") {
          ocrStatus.textContent = `Reading image… ${Math.round(update.progress * 100)}%`;
        }
      }
    });
    const { data } = await worker.recognize(file);
    ocrText.value = data.text.trim();
    updateOcrExport();
    ocrStatus.textContent = ocrText.value ? "Review the extracted text before using it." : "No text found. Try a clearer image.";
  } catch (error) {
    ocrStatus.textContent = error.message || "Text recognition failed. Try a different image.";
  } finally {
    if (worker) await worker.terminate().catch(() => {});
    ocrText.readOnly = false;
    controls.forEach(control => { control.disabled = false; });
  }
});

ocrDownload.addEventListener("click", () => {
  downloadToolFile(new Blob([ocrText.value], { type: "text/plain;charset=utf-8" }), "aks-image-text.txt");
});
ocrCopy.addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(ocrText.value);
    ocrExportStatus.textContent = "Text copied.";
  } catch {
    ocrExportStatus.textContent = "Select the text and copy it, or download the text file.";
  }
});
