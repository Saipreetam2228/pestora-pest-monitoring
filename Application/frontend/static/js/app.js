(function () {
  "use strict";

  /* ------------------------------ Elements ------------------------------ */

  const form = document.getElementById("detectionForm");
  const dropzone = document.getElementById("dropzone");
  const imageInput = document.getElementById("imageInput");

  const previewCard = document.getElementById("previewCard");
  const previewImage = document.getElementById("previewImage");
  const previewName = document.getElementById("previewName");
  const previewSize = document.getElementById("previewSize");
  const removeImageBtn = document.getElementById("removeImageBtn");

  const analyzeBtn = document.getElementById("analyzeBtn");
  const analyzeAnotherBtn = document.getElementById("analyzeAnotherBtn");

  const formError = document.getElementById("formError");
  const formErrorText = document.getElementById("formErrorText");

  const stateEmpty = document.getElementById("stateEmpty");
  const stateLoading = document.getElementById("stateLoading");
  const stateResult = document.getElementById("stateResult");
  const resultLive = document.getElementById("resultLive");
  const resultPanel = document.getElementById("resultPanel");

  const engineStatus = document.getElementById("engineStatus");
  const engineStatusText = document.getElementById("engineStatusText");

  const MAX_FILE_BYTES = 12 * 1024 * 1024; // 12MB safety cap
  const ACCEPTED_TYPES = ["image/png", "image/jpeg", "image/webp"];
  const DECISION_THRESHOLD_PCT = "10.4785%";

  let currentObjectUrl = null;
  let isSubmitting = false;

  /* ------------------------------ Utilities ------------------------------ */

  function formatBytes(bytes) {
    if (!bytes && bytes !== 0) return "";
    if (bytes < 1024) return bytes + " B";
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
    return (bytes / (1024 * 1024)).toFixed(2) + " MB";
  }

  function toPercent(value, digits) {
    if (typeof value !== "number" || Number.isNaN(value)) return "—";
    return (value * 100).toFixed(digits === undefined ? 2 : digits) + "%";
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function showError(message) {
    formErrorText.textContent = message;
    formError.classList.add("is-active");
  }

  function clearError() {
    formError.classList.remove("is-active");
    formErrorText.textContent = "";
  }

  function setResultState(name) {
    [stateEmpty, stateLoading, stateResult].forEach(function (el) {
      el.classList.remove("is-active");
    });
    if (name === "empty") stateEmpty.classList.add("is-active");
    if (name === "loading") stateLoading.classList.add("is-active");
    if (name === "result") stateResult.classList.add("is-active");
  }

  /* ------------------------------ File selection ------------------------------ */

  function handleFile(file) {
    clearError();

    if (!file) return;

    if (ACCEPTED_TYPES.indexOf(file.type) === -1) {
      showError("Unsupported file type. Please upload a JPG, PNG, or WEBP image.");
      resetSelection();
      return;
    }

    if (file.size > MAX_FILE_BYTES) {
      showError("That image is too large. Please upload a file under 12 MB.");
      resetSelection();
      return;
    }

    if (currentObjectUrl) {
      URL.revokeObjectURL(currentObjectUrl);
    }

    currentObjectUrl = URL.createObjectURL(file);
    previewImage.src = currentObjectUrl;
    previewName.textContent = file.name;
    previewSize.textContent = formatBytes(file.size);

    previewCard.classList.add("is-active");
    analyzeBtn.disabled = false;
    setResultState("empty");
  }

  function resetSelection() {
    imageInput.value = "";
    previewCard.classList.remove("is-active");
    analyzeBtn.disabled = true;
    if (currentObjectUrl) {
      URL.revokeObjectURL(currentObjectUrl);
      currentObjectUrl = null;
    }
  }

  imageInput.addEventListener("change", function () {
    const file = imageInput.files && imageInput.files[0];
    handleFile(file);
  });

  removeImageBtn.addEventListener("click", function () {
    resetSelection();
    clearError();
    setResultState("empty");
  });

  /* ------------------------------ Drag & drop ------------------------------ */

  ["dragenter", "dragover"].forEach(function (evtName) {
    dropzone.addEventListener(evtName, function (e) {
      e.preventDefault();
      e.stopPropagation();
      dropzone.classList.add("is-dragover");
    });
  });

  ["dragleave", "drop"].forEach(function (evtName) {
    dropzone.addEventListener(evtName, function (e) {
      e.preventDefault();
      e.stopPropagation();
      dropzone.classList.remove("is-dragover");
    });
  });

  dropzone.addEventListener("drop", function (e) {
    const file = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
    if (file) {
      // Reflect into the input so the form submission stays consistent.
      const dt = new DataTransfer();
      dt.items.add(file);
      imageInput.files = dt.files;
      handleFile(file);
    }
  });

  /* ------------------------------ Result rendering ------------------------------ */

  function renderResult(result) {
    const isAccept = result.decision === "ACCEPT";
    const confidencePct = toPercent(result.confidence, 2);
    const thresholdPct = typeof result.decision_threshold === "number"
      ? toPercent(result.decision_threshold, 4)
      : DECISION_THRESHOLD_PCT;

    const top3 = Array.isArray(result.top_3_predictions) ? result.top_3_predictions : [];
    const maxTop3Confidence = top3.reduce(function (max, item) {
      return Math.max(max, typeof item.confidence === "number" ? item.confidence : 0);
    }, 0.0001);

    const top3Html = top3.map(function (item, idx) {
      const rank = item.rank || idx + 1;
      const widthPct = Math.max(4, (item.confidence / maxTop3Confidence) * 100);
      return (
        '<li class="top3__row" data-rank="' + rank + '">' +
          '<span class="top3__rank">' + rank + '</span>' +
          '<span class="top3__bar-wrap">' +
            '<span class="top3__name">' + escapeHtml(item.pest_name) + '</span>' +
            '<span class="top3__track"><span class="top3__fill" style="width:' + widthPct.toFixed(1) + '%"></span></span>' +
          '</span>' +
          '<span class="top3__value">' + toPercent(item.confidence, 2) + '</span>' +
        '</li>'
      );
    }).join("");

    const decisionStripHtml = isAccept
      ? (
        '<div class="decision-strip decision-strip--accept">' +
          '<span class="decision-strip__label">' +
            '<svg viewBox="0 0 20 20" fill="none"><path d="M4 10.5l3.5 3.5L16 6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>' +
            'Prediction accepted' +
          '</span>' +
          '<span>Confidence met the decision threshold</span>' +
        '</div>'
      )
      : (
        '<div class="decision-strip decision-strip--abstain">' +
          '<span class="decision-strip__label">' +
            '<svg viewBox="0 0 20 20" fill="none"><circle cx="10" cy="10" r="8" stroke="currentColor" stroke-width="1.8"/><path d="M10 6v5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><circle cx="10" cy="13.6" r="1" fill="currentColor"/></svg>' +
            'Prediction uncertain' +
          '</span>' +
          '<span>Pestora has abstained</span>' +
        '</div>'
      );

    const headlineNote = isAccept
      ? "Model confidence met the configured decision threshold, so this prediction is presented as a reliable read."
      : "Confidence fell below the decision threshold. Pestora is not confident enough to present this as a diagnosis.";

    const guidanceHtml = isAccept
      ? ""
      : (
        '<div class="result-guidance">' +
          '<strong>What to try:</strong> Upload a clearer, closer photo of the affected leaf, stem, or grain, ' +
          'ideally in good natural light with the pest or damage clearly visible.' +
        '</div>'
      );

    resultLive.innerHTML =
      decisionStripHtml +
      '<div class="result-headline">' +
        '<span class="result-headline__eyebrow">' + (isAccept ? "Detected pest" : "Most likely (unconfirmed)") + '</span>' +
        '<h4 class="result-headline__pest">' + escapeHtml(result.predicted_pest) + '</h4>' +
        '<p class="result-headline__note">' + headlineNote + '</p>' +
        guidanceHtml +
      '</div>' +
      '<div class="gauge">' +
        '<div class="gauge__track">' +
          '<div class="gauge__threshold"></div>' +
          '<div class="gauge__fill" data-decision="' + escapeHtml(result.decision) + '" style="width:' + (result.confidence * 100) + '%"></div>' +
        '</div>' +
        '<div class="gauge__ticks"><span>0%</span><span>50%</span><span>100%</span></div>' +
      '</div>' +
      '<div class="gauge__readout">' +
        '<div class="gauge__confidence">' + confidencePct + '</div>' +
        '<div class="gauge__label">threshold<br><b>' + thresholdPct + '</b></div>' +
      '</div>' +
      '<div class="top3">' +
        '<div class="top3__title">Top‑3 predictions</div>' +
        '<ol class="top3__list">' + top3Html + '</ol>' +
      '</div>';

    setResultState("result");
  }

  /* ------------------------------ Submit / analyze ------------------------------ */

  form.addEventListener("submit", function (e) {
    e.preventDefault();

    if (isSubmitting) return;

    clearError();

    const file = imageInput.files && imageInput.files[0];
    if (!file) {
      showError("Please select an image first.");
      return;
    }

    isSubmitting = true;
    analyzeBtn.disabled = true;
    setResultState("loading");
    resultPanel.scrollIntoView({ behavior: "smooth", block: "nearest" });

    const formData = new FormData();
    formData.append("image", file);

    fetch("/predict", {
      method: "POST",
      body: formData
    })
      .then(function (response) {
        return response
          .json()
          .catch(function () {
            throw new Error("The server returned an unexpected response.");
          })
          .then(function (data) {
            return { ok: response.ok, data: data };
          });
      })
      .then(function (payload) {
        const data = payload.data;

        if (!payload.ok || !data || data.success !== true || !data.result) {
          const message = (data && data.error) || "Unable to analyze the image right now.";
          throw new Error(message);
        }

        renderResult(data.result);
      })
      .catch(function (error) {
        setResultState("empty");
        showError(
          error && error.message
            ? error.message
            : "Unable to analyze the image right now. Please make sure the Pestora backend is running and try again."
        );
      })
      .finally(function () {
        isSubmitting = false;
        analyzeBtn.disabled = false;
      });
  });

  analyzeAnotherBtn.addEventListener("click", function () {
    resetSelection();
    clearError();
    setResultState("empty");
    document.getElementById("uploadPanel").scrollIntoView({ behavior: "smooth", block: "nearest" });
  });

  /* ------------------------------ Engine health ------------------------------ */

  function checkEngineHealth() {
    fetch("/health", { method: "GET" })
      .then(function (response) {
        if (!response.ok) throw new Error("offline");
        return response.json();
      })
      .then(function () {
        engineStatus.setAttribute("data-state", "online");
        engineStatusText.textContent = "Engine online";
      })
      .catch(function () {
        engineStatus.setAttribute("data-state", "offline");
        engineStatusText.textContent = "Engine offline";
      });
  }

  checkEngineHealth();
  setInterval(checkEngineHealth, 30000);
})();
