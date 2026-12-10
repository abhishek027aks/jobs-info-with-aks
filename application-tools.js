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
const downloadResumeHtml = byId("download-resume-html");
const resumeSectionNames = {
  summary: "Professional summary", experience: "Experience", projects: "Projects",
  education: "Education", skills: "Skills", certificates: "Certifications and achievements"
};
const experienceFirst = ["summary", "experience", "skills", "education", "projects", "certificates"];
const skillsFirst = ["summary", "skills", "projects", "experience", "education", "certificates"];
const educationFirst = ["summary", "education", "skills", "projects", "experience", "certificates"];

const resumeTemplates = {
  ats: { order: experienceFirst, help: "Use clear headings and keywords you can demonstrate." },
  chronological: { order: experienceFirst, help: "Enter your most recent role first, followed by earlier roles." },
  functional: { order: skillsFirst, titles: { skills: "Key competencies" }, help: "Group your strongest skills and support them with examples." },
  hybrid: { order: ["summary", "skills", "experience", "projects", "education", "certificates"], help: "Show your strongest skills before your employment history." },
  targeted: { order: skillsFirst, help: "Use the headline for the exact job title and prioritise relevant achievements." },
  fresher: { order: educationFirst, titles: { experience: "Internships and practical experience" }, help: "Lead with education, relevant skills and projects." },
  student: { order: educationFirst, titles: { certificates: "Activities and achievements" }, help: "Include relevant coursework, clubs and projects." },
  internship: { order: educationFirst, titles: { projects: "Academic and personal projects" }, help: "Describe your coursework and what you built or contributed." },
  experienced: { order: experienceFirst, help: "Quantify results where you can and list recent experience first." },
  executive: { order: experienceFirst, titles: { summary: "Executive profile", experience: "Leadership and results" }, help: "Show your scope of responsibility, strategic decisions and outcomes." },
  basic: { order: experienceFirst, help: "Use a clean single-column layout with standard headings." },
  professional: { order: experienceFirst, help: "Use a corporate header with an emphasis on work experience." },
  modern: { order: skillsFirst, help: "Use a coloured header and compact two-column sections." },
  minimalist: { order: experienceFirst, help: "Use an understated single column with clear spacing." },
  creative: { order: ["summary", "projects", "skills", "experience", "education", "certificates"], help: "Use a visual accent, highlight projects and include a portfolio link." },
  software: { order: skillsFirst, titles: { skills: "Technical skills", projects: "Software projects" }, help: "Show the stack, your contribution and a portfolio or GitHub link." },
  engineering: { order: skillsFirst, titles: { skills: "Engineering skills and tools", projects: "Engineering projects" }, help: "Include disciplines, tools, standards and practical outcomes relevant to the role." },
  banking: { order: experienceFirst, titles: { skills: "Banking and finance skills" }, help: "Include relevant analysis, controls, operations or client outcomes." },
  teaching: { order: educationFirst, titles: { experience: "Teaching experience", certificates: "Teaching credentials" }, help: "List subjects, levels taught and qualifications." },
  medical: { order: ["summary", "education", "certificates", "experience", "skills", "projects"], titles: { certificates: "Registrations and certifications", experience: "Clinical experience" }, help: "Include relevant registration and clinical training, without patient details." },
  change: { order: skillsFirst, titles: { skills: "Transferable skills" }, help: "Connect your previous achievements to the new role." },
  gap: { order: skillsFirst, extra: "Career break note (optional)", help: "Add a short career break note only if you want to explain the gap." },
  return: { order: skillsFirst, extra: "Career break and readiness (optional)", help: "Highlight recent learning and the skills you bring back to work." },
  freelancer: { order: skillsFirst, titles: { projects: "Selected client work", experience: "Freelance experience" }, help: "Show your role, deliverables and outcomes for selected engagements." },
  parttime: { order: skillsFirst, extra: "Availability", help: "Keep relevant experience concise and note your availability." },
  campus: { order: educationFirst, titles: { projects: "Academic projects", certificates: "Campus activities and achievements" }, help: "Include academic projects, campus activities and internships." },
  cv: { order: educationFirst, titles: { projects: "Research and projects" }, extra: "Publications and academic contributions", help: "Use the additional field for publications, conferences or research contributions." },
  biodata: { order: educationFirst, extra: "Required biodata fields", help: "Add only the personal details specifically required by the employer’s form." },
  letter: { help: "Add the employer, recipient and letter body in the Cover letter details fields." },
  portfolio: { order: ["summary", "projects", "skills", "experience", "education", "certificates"], titles: { projects: "Selected work" }, help: "List your work samples, what you did, results and a portfolio link." },
  web: { order: skillsFirst, help: "Download HTML to share a standalone web resume with your selected design." },
  video: { order: ["summary", "skills", "experience", "projects", "education", "certificates"], titles: { summary: "Opening introduction", projects: "Work example to describe" }, extra: "Closing lines", help: "Write a short spoken script. Use it to record your introduction separately." }
};

const templateDesigns = {
  ats: "basic", chronological: "professional", functional: "minimalist", hybrid: "modern",
  targeted: "professional", fresher: "basic", student: "minimalist", internship: "modern",
  experienced: "professional", executive: "executive", software: "modern", engineering: "professional",
  banking: "executive", teaching: "academic", medical: "academic", change: "modern",
  gap: "minimalist", return: "professional", freelancer: "creative", parttime: "basic",
  basic: "basic", professional: "professional", modern: "modern", minimalist: "minimalist", creative: "creative",
  campus: "modern", cv: "academic", biodata: "basic", letter: "letter",
  portfolio: "creative", web: "modern", video: "minimalist"
};
const customSections = byId("resume-custom-sections");
byId("resume-add-section").addEventListener("click", () => {
  customSections.append(byId("resume-section-template").content.cloneNode(true));
  customSections.lastElementChild.querySelector(".resume-custom-title").focus();
});
customSections.addEventListener("click", event => {
  const button = event.target.closest("button");
  if (!button) return;
  const row = button.closest(".resume-custom-row");
  if (button.hasAttribute("data-section-remove")) {
    const focusTarget = row.nextElementSibling || row.previousElementSibling;
    row.remove();
    (focusTarget?.querySelector(".resume-custom-title") || byId("resume-add-section")).focus();
  } else {
    const before = button.dataset.sectionMove === "-1";
    const neighbour = before ? row.previousElementSibling : row.nextElementSibling;
    if (neighbour) {
      if (before) neighbour.before(row);
      else neighbour.after(row);
      button.focus();
    }
  }
  updateResume();
});
const galleryGroup = byId("resume-template-group");
const templateCards = byId("resume-template-cards");
const templateSelect = resumeForm.elements.template;
const templateGroups = [...templateSelect.querySelectorAll("optgroup")];
templateGroups.forEach((group, index) => galleryGroup.add(new Option(group.label, String(index))));

function drawTemplateCards() {
  const group = templateGroups[Number(galleryGroup.value)];
  templateCards.replaceChildren(...[...group.children].map(option => {
    const type = option.value;
    const template = resumeTemplates[type];
    const card = document.createElement("button");
    card.type = "button";
    card.className = "resume-template-card";
    card.dataset.resumeType = type;
    card.setAttribute("aria-pressed", String(templateSelect.value === type));
    const sample = document.createElement("span");
    sample.className = "resume-sheet";
    sample.dataset.design = templateDesigns[type];
    sample.setAttribute("aria-hidden", "true");
    const caption = document.createElement("span");
    caption.className = "resume-sheet-top";
    sample.append(caption);
    const fields = template.order ? template.order.slice(0, 3).map(key => template.titles?.[key] || resumeSectionNames[key]) : ["Employer", "Letter body", "Signature"];
    for (const field of fields) {
      const row = document.createElement("span");
      row.textContent = field;
      sample.append(row);
    }
    const name = document.createElement("strong");
    name.textContent = option.label;
    card.append(sample, name);
    return card;
  }));
}

galleryGroup.addEventListener("change", drawTemplateCards);
templateCards.addEventListener("click", event => {
  const card = event.target.closest("[data-resume-type]");
  if (!card) return;
  templateSelect.value = card.dataset.resumeType;
  resumeForm.elements.design.value = "auto";
  updateResume();
  templateSelect.focus();
});
templateSelect.addEventListener("change", () => {
  galleryGroup.value = String(templateGroups.indexOf(templateSelect.selectedOptions[0].parentElement));
  drawTemplateCards();
});
drawTemplateCards();

const resumeExtras = new Map();
let previousResumeType = "";

function updateResume() {
  const selectedType = resumeForm.elements.template.value;
  const extraField = resumeForm.elements.extra;
  if (selectedType !== previousResumeType) {
    resumeExtras.set(previousResumeType, extraField.value);
    extraField.value = resumeExtras.get(selectedType) || "";
    previousResumeType = selectedType;
  }
  const data = new FormData(resumeForm);
  const value = key => String(data.get(key) ?? "").trim();
  const template = resumeTemplates[value("template")] || resumeTemplates.ats;
  const design = value("design") === "auto" ? templateDesigns[selectedType] || "basic" : value("design");
  const contact = ["email", "phone", "city", "portfolio"].map(value).filter(Boolean).join(" · ");
  const lines = [];
  for (const card of templateCards.children) {
    card.setAttribute("aria-pressed", String(card.dataset.resumeType === selectedType));
  }
  resumePrint.dataset.design = design;
  resumePrint.replaceChildren();
  byId("resume-template-help").textContent = template.help;
  byId("resume-letter-fields").hidden = Boolean(template.order);
  byId("resume-profile-fields").hidden = !template.order;
  byId("resume-education-fields").hidden = !template.order;
  byId("resume-extra-fields").hidden = !template.extra;
  byId("resume-extra-title").textContent = template.extra || "Additional information";
  byId("resume-extra-label").textContent = template.extra || "";

  function add(parent, tag, text) {
    if (!text) return;
    const node = document.createElement(tag);
    node.textContent = text;
    parent.append(node);
    lines.push(text);
  }

  function addSection(title, text) {
    const section = document.createElement("div");
    section.className = "resume-part";
    resumePrint.append(section);
    add(section, "h3", title);
    add(section, "p", text);
  }

  const header = document.createElement("div");
  header.className = "resume-heading";
  resumePrint.append(header);
  add(header, "h2", value("fullName"));
  add(header, "p", value("headline"));
  add(header, "p", contact);

  if (template.order) {
    for (const key of template.order) {
      const text = value(key);
      if (!text) continue;
      addSection(template.titles?.[key] || resumeSectionNames[key], text);
    }
    if (template.extra && value("extra")) {
      addSection(template.extra, value("extra"));
    }
  } else {
    add(resumePrint, "p", value("employer"));
    if (value("letterBody")) {
      add(resumePrint, "p", "Dear " + (value("recipient") || "Hiring Manager") + ",");
      add(resumePrint, "p", value("letterBody"));
      if (value("fullName")) add(resumePrint, "p", "Sincerely,\n" + value("fullName"));
    }
  }

  for (const row of customSections.children) {
    const body = row.querySelector(".resume-custom-body").value.trim();
    if (!body) continue;
    addSection(row.querySelector(".resume-custom-title").value.trim() || "Additional information", body);
  }

  const empty = lines.length === 0;
  resumePrint.hidden = empty;
  byId("resume-empty").hidden = !empty;
  printResume.disabled = empty;
  downloadResume.disabled = empty;
  downloadResumeHtml.disabled = empty;
  return lines.join("\n\n");
}
resumeForm.addEventListener("input", updateResume);
resumeForm.addEventListener("reset", () => {
  resumeExtras.clear();
  customSections.replaceChildren();
  previousResumeType = "";
  setTimeout(() => { galleryGroup.value = "0"; drawTemplateCards(); updateResume(); }, 0);
});
printResume.addEventListener("click", () => printPreview("resume"));
const resumeDocumentStyles = `
.resume-preview { max-width: 800px; margin: auto; padding: 24px; color: #162237; font: 16px/1.5 Arial, sans-serif; overflow-wrap: anywhere; }
.resume-preview p { white-space: pre-wrap; margin: .4em 0; }
.resume-preview h2 { margin: 0; font-size: 1.85rem; }
.resume-preview h3 { font-size: 1.05rem; margin: 1em 0 .35em; break-after: avoid; }
.resume-preview[data-design=professional] .resume-heading { padding-bottom: .6em; border-bottom: 3px solid #234775; }
.resume-preview[data-design=modern] .resume-heading { border-left: 5px solid #16646c; padding-left: 14px; }
.resume-preview[data-design=minimalist] h3 { border: 0; font-weight: 650; }
.resume-preview[data-design=creative] .resume-heading { padding: 12px; border: 2px solid #783c82; }
.resume-preview[data-design=creative] h3 { color: #6b2d73; border-color: #b47aba; }
.resume-preview[data-design=executive] .resume-heading { border-block: 2px solid #9b793e; padding: 10px 0; }
.resume-preview[data-design=academic] { font-family: Georgia, serif; }
.resume-preview[data-design=academic] .resume-heading { text-align: center; border-bottom: 1px solid #626e7d; }
.resume-preview[data-design=letter] h3 { border: 0; }
.resume-preview[data-design=letter] > p { margin: 1em 0; }
.resume-preview[data-design=modern], .resume-preview[data-design=creative] { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:8px 18px; }
.resume-preview[data-design=modern] .resume-heading, .resume-preview[data-design=creative] .resume-heading { grid-column:1/-1; }
.resume-preview[data-design=modern] .resume-heading { background:#153b60; color:white; border:0; padding:12px 16px; }
.resume-preview[data-design=creative] .resume-heading { border:0; border-top:6px solid #cc8627; background:#fff4e6; color:#583707; }
.resume-part { break-inside:avoid; }
@media screen and (max-width:540px) { .resume-preview[data-design=modern], .resume-preview[data-design=creative] { grid-template-columns:1fr; } }
`;
function saveResumeFile(content, type, extension) {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const link = document.createElement("a");
  link.href = url;
  link.download = "aks-" + resumeForm.elements.template.value + "." + extension;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
downloadResume.addEventListener("click", () => saveResumeFile(updateResume(), "text/plain;charset=utf-8", "txt"));
downloadResumeHtml.addEventListener("click", () => {
  updateResume();
  const wrapper = resumePrint.cloneNode(true);
  wrapper.removeAttribute("id");
  const html = '<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Professional profile</title><style>' +
    resumeDocumentStyles + '</style><body>' + wrapper.outerHTML + '</body></html>';
  saveResumeFile(html, "text/html;charset=utf-8", "html");
});
updateResume();


function openBackgroundFromLink() {
  if (location.hash === "#background") byId("background").open = true;
}
window.addEventListener("hashchange", openBackgroundFromLink);
openBackgroundFromLink();
