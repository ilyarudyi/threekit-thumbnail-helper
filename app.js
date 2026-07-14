const CAMERA_NAME = "";

(async function () {
  const statusEl = document.getElementById("status");
  const snapshotBtn = document.getElementById("snapshotBtn");
  const downloadBtn = document.getElementById("downloadBtn");
  const filenameInput = document.getElementById("filenameInput");
  const previewWrap = document.getElementById("previewWrap");
  const previewImg = document.getElementById("previewImg");

  let threekitApi = null;
  let lastSnapshotDataUrl = null;

  function setStatus(text) {
    statusEl.textContent = text;
  }

  function dataUrlToBlob(dataUrl) {
    const [header, base64] = dataUrl.split(",");
    const mimeMatch = header.match(/data:(.*?);base64/);
    const mime = mimeMatch ? mimeMatch[1] : "image/png";
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return new Blob([bytes], { type: mime });
  }

  function downloadDataUrl(dataUrl, filename) {
    const blob = dataUrlToBlob(dataUrl);
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  async function initPlayer() {
    const cfg = window.THREEKIT_CONFIG;

    const initOptions = {
      authToken: cfg.authToken,
      el: document.getElementById("player"),
      assetId: cfg.assetId,
      orgId: cfg.orgId,
      showConfigurator: true,
    };

    if (cfg.stageId) {
      initOptions.stageId = cfg.stageId;
    }
    if (cfg.environment) {
      initOptions.environment = cfg.environment;
    }

    const player = await window.threekitPlayer(initOptions);
    threekitApi = player;
    setStatus("Player ready");
    snapshotBtn.disabled = false;
  }

  async function createThumbnail() {
    if (!threekitApi) return;

    snapshotBtn.disabled = true;
    downloadBtn.disabled = true;
    setStatus("Rendering snapshot…");

    try {
      const thumbnailCamera = threekitApi.scene.get({
        name: CAMERA_NAME,
        hierarchical: true,
      })?.id;

      if (!thumbnailCamera) {
        setStatus(`${CAMERA_NAME} not found`);
        return;
      }

      const dataUrl = await threekitApi.snapshotAsync({
        size: {
          width: 256,
          height: 256,
        },
        mimeType: "image/jpg",
        cameraId: thumbnailCamera,
      });

      lastSnapshotDataUrl = dataUrl;
      previewImg.src = dataUrl;
      previewWrap.hidden = false;
      downloadBtn.disabled = false;
      setStatus("Snapshot ready");
    } catch (err) {
      console.error("Snapshot failed", err);
      setStatus("Snapshot failed: " + (err && err.message ? err.message : err));
    } finally {
      snapshotBtn.disabled = false;
    }
  }

  function extensionForDataUrl(dataUrl) {
    const mimeMatch = dataUrl.match(/^data:image\/(\w+);base64/);
    const mime = mimeMatch ? mimeMatch[1] : "png";
    return mime === "jpeg" ? "jpg" : mime;
  }

  function downloadThumbnail() {
    if (!lastSnapshotDataUrl) return;

    const extension = extensionForDataUrl(lastSnapshotDataUrl);
    const typed = filenameInput.value.trim();
    const baseName = typed
      ? typed.replace(/[^a-z0-9_-]+/gi, "-")
      : `thumbnail-${new Date().toISOString().replace(/[:.]/g, "-")}`;

    downloadDataUrl(lastSnapshotDataUrl, `${baseName}.${extension}`);
  }

  snapshotBtn.addEventListener("click", createThumbnail);
  downloadBtn.addEventListener("click", downloadThumbnail);

  try {
    await initPlayer();
  } catch (err) {
    console.error("Failed to init Threekit player", err);
    setStatus("Failed to load player: " + (err && err.message ? err.message : err));
  }
})();
