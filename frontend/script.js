// script.js
const API_URL = "http://127.0.0.1:8000/predict"; // adjust if your backend runs elsewhere

// DOM
const dropzone = document.getElementById("dropzone");
const fileInput = document.getElementById("fileInput");
const browseBtn = document.getElementById("browseBtn");
const previewImage = document.getElementById("previewImage");
const previewArea = document.getElementById("previewArea");
const predictBtn = document.getElementById("predictBtn");
const clearBtn = document.getElementById("clearBtn");
const spinner = document.getElementById("spinner");
const resultsDiv = document.getElementById("results");
const predClassEl = document.getElementById("predClass");
const predConfidenceEl = document.getElementById("predConfidence");
const predPctEl = document.getElementById("confidencePct");
const top3El = document.getElementById("top3");
const errorEl = document.getElementById("error");
const historyDiv = document.getElementById("history");
const darkToggle = document.getElementById("darkToggle");
const clearHistoryBtn = document.getElementById("clearHistoryBtn");
const useWebcamBtn = document.getElementById("useWebcamBtn");
const captureBtn = document.getElementById("captureBtn");
const webcamCanvas = document.getElementById("webcamCanvas");

let currentFile = null;
let stream = null;
let history = JSON.parse(localStorage.getItem("cifar_history") || "[]");

// Helpers
function setLoading(on) {
  spinner.hidden = !on;
  predictBtn.disabled = on || !currentFile;
}

function showError(msg) {
  errorEl.hidden = false;
  errorEl.textContent = msg;
  setLoading(false);
}

function clearError() {
  errorEl.hidden = true;
  errorEl.textContent = "";
}

function renderHistory() {
  historyDiv.innerHTML = "";
  if (history.length === 0) {
    historyDiv.innerHTML = "<small>No history yet.</small>";
    return;
  }
  history.slice().reverse().forEach(item => {
    const div = document.createElement("div");
    div.className = "history-item";
    const img = document.createElement("img");
    img.src = item.thumbnail;
    const meta = document.createElement("div");
    meta.innerHTML = `<div style="font-weight:700">${item.pred}</div><div style="font-size:12px;color:var(--muted)">${new Date(item.t).toLocaleString()}</div>`;
    div.appendChild(img); div.appendChild(meta);
    historyDiv.appendChild(div);
  });
}

// Dropzone handlers
dropzone.addEventListener("click", () => fileInput.click());
browseBtn.addEventListener("click", () => fileInput.click());

dropzone.addEventListener("dragover", (e) => {
  e.preventDefault();
  dropzone.style.borderColor = "#2563eb";
});
dropzone.addEventListener("dragleave", (e) => {
  dropzone.style.borderColor = "";
});
dropzone.addEventListener("drop", (e) => {
  e.preventDefault();
  dropzone.style.borderColor = "";
  const f = e.dataTransfer.files?.[0];
  if (f) handleFile(f);
});

// File input
fileInput.addEventListener("change", (e) => {
  const f = e.target.files?.[0];
  if (f) handleFile(f);
});

function handleFile(file) {
  clearError();
  if (!file.type.startsWith("image/")) return showError("Please upload an image file.");
  currentFile = file;
  const reader = new FileReader();
  reader.onload = () => {
    previewImage.src = reader.result;
    previewImage.hidden = false;
    webcamCanvas.hidden = true;
    predictBtn.disabled = false;
  };
  reader.readAsDataURL(file);
}

// Clear
clearBtn.addEventListener("click", () => {
  currentFile = null;
  previewImage.src = "";
  previewImage.hidden = true;
  predictBtn.disabled = true;
  clearError();
});

// Predict
predictBtn.addEventListener("click", async () => {
  if (!currentFile) return showError("No image selected.");
  setLoading(true);
  clearError();
  try {
    const fd = new FormData();
    fd.append("file", currentFile, currentFile.name);
    const resp = await fetch(API_URL, { method: "POST", body: fd });
    if (!resp.ok) {
      const txt = await resp.text();
      throw new Error(txt || `Server responded ${resp.status}`);
    }
    const data = await resp.json();
    renderPrediction(data);
    // save to history
    history.push({ t: Date.now(), pred: data.class, confidence: data.confidence, thumbnail: previewImage.src });
    localStorage.setItem("cifar_history", JSON.stringify(history.slice(-50)));
    renderHistory();
  } catch (err) {
    console.error(err);
    showError("Prediction failed: " + (err.message || err));
  } finally {
    setLoading(false);
  }
});

function renderPrediction(data) {
  if (!data || !data.predictions) {
    return showError("Invalid response from server.");
  }
  predClassEl.textContent = data.class;
  predConfidenceEl.textContent = (data.confidence).toFixed(3);
  predPctEl.textContent = Math.round(data.confidence * 100) + "%";
  document.getElementById("topResult").hidden = false;

  // Convert predictions object to sorted array
  const arr = Object.entries(data.predictions).map(([k,v]) => ({k, v: Number(v)}));
  arr.sort((a,b) => b.v - a.v);
  top3El.innerHTML = "";
  arr.slice(0, 3).forEach(item => {
    const row = document.createElement("div");
    row.className = "pred-row";
    const name = document.createElement("div");
    name.className = "pred-name";
    name.textContent = item.k;
    const barWrap = document.createElement("div");
    barWrap.className = "pred-bar";
    const bar = document.createElement("i");
    bar.style.width = (item.v * 100) + "%";
    barWrap.appendChild(bar);
    const val = document.createElement("div");
    val.className = "pred-val";
    val.textContent = (item.v * 100).toFixed(1) + "%";
    row.appendChild(name); row.appendChild(barWrap); row.appendChild(val);
    top3El.appendChild(row);
  });
}

// Dark mode
darkToggle.addEventListener("click", () => {
  document.body.classList.toggle("dark");
  const isDark = document.body.classList.contains("dark");
  darkToggle.textContent = isDark ? "☀️ Light" : "🌙 Dark";
});

// Clear history
clearHistoryBtn.addEventListener("click", () => {
  localStorage.removeItem("cifar_history");
  history = [];
  renderHistory();
});

// Sample images
document.querySelectorAll(".sample").forEach(img => {
  img.addEventListener("click", () => {
    // load remote or local sample as blob
    fetch(img.src).then(res => res.blob()).then(blob => {
      const file = new File([blob], "sample.png", { type: blob.type });
      handleFile(file);
    });
  });
});

// Webcam capture (bonus)
useWebcamBtn.addEventListener("click", async () => {
  clearError();
  if (stream) {
    // stop
    stream.getTracks().forEach(t => t.stop());
    stream = null;
    useWebcamBtn.textContent = "Use Webcam";
    captureBtn.hidden = true;
    webcamCanvas.hidden = true;
    previewImage.hidden = true;
    return;
  }
  try {
    stream = await navigator.mediaDevices.getUserMedia({ video: { width: 640, height: 480 } });
    const video = document.createElement("video");
    video.autoplay = true;
    video.srcObject = stream;
    await video.play();
    // draw first frame onto canvas
    webcamCanvas.width = 320;
    webcamCanvas.height = 240;
    webcamCanvas.hidden = false;
    const ctx = webcamCanvas.getContext("2d");
    ctx.drawImage(video, 0, 0, webcamCanvas.width, webcamCanvas.height);
    // show as preview image using canvas dataURL
    previewImage.src = webcamCanvas.toDataURL("image/png");
    previewImage.hidden = false;
    useWebcamBtn.textContent = "Stop Webcam";
    captureBtn.hidden = false;
    // store video reference for capture
    webcamCanvas._video = video;
  } catch (err) {
    showError("Unable to access webcam: " + err.message);
  }
});

captureBtn.addEventListener("click", () => {
  if (!webcamCanvas._video) return;
  const video = webcamCanvas._video;
  const ctx = webcamCanvas.getContext("2d");
  ctx.drawImage(video, 0, 0, webcamCanvas.width, webcamCanvas.height);
  const dataURL = webcamCanvas.toDataURL("image/png");
  previewImage.src = dataURL;
  previewImage.hidden = false;
  // convert to file-like object so predict flow works
  fetch(dataURL).then(res => res.blob()).then(blob => {
    const file = new File([blob], "webcam.png", { type: "image/png" });
    handleFile(file);
  });
});

// Init
renderHistory();
setLoading(false);
clearError();
