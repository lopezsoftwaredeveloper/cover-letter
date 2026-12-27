(function () {
  var AXIS_START = 2015;
  var AXIS_YEARS = 12;
  var LABEL_GAP = 25;
  var root = document.getElementById("experience-timeline");
  var desktop = window.matchMedia("(min-width: 801px)");

  if (!root) return;

  var items = Array.prototype.slice.call(root.querySelectorAll(".timeline__item"));

  function yearSpan(item) {
    var startYear = Number(item.getAttribute("data-start"));
    var endYear = Number(item.getAttribute("data-end"));
    var current = item.getAttribute("data-current") === "true";
    var startBand = startYear - AXIS_START;
    var endBand = current ? AXIS_YEARS : endYear - AXIS_START + 1;

    return {
      startYear: startYear,
      endYear: endYear,
      current: current,
      startBand: startBand,
      endBand: endBand,
      start: startBand / AXIS_YEARS,
      end: current ? 1 : endBand / AXIS_YEARS,
    };
  }

  function overlaps(a, b) {
    return a.startBand < b.endBand && b.startBand < a.endBand;
  }

  function isHandoff(earlier, later) {
    return later.startYear === earlier.endYear && later.endBand > earlier.endBand;
  }

  function isConcurrent(a, b) {
    if (!overlaps(a, b)) return false;
    if (a.startBand < b.startBand) return !isHandoff(a, b);
    if (b.startBand < a.startBand) return !isHandoff(b, a);
    return true;
  }

  function assignLanes(kind) {
    var group = items.filter(function (item) {
      return item.classList.contains("timeline__item--" + kind);
    });
    var lanes = [];

    group.forEach(function (item) {
      var span = yearSpan(item);
      var lane = 0;

      while (
        lanes[lane] &&
        lanes[lane].some(function (other) {
          return isConcurrent(span, other);
        })
      ) {
        lane += 1;
      }

      if (!lanes[lane]) lanes[lane] = [];
      lanes[lane].push(span);
      item.setAttribute("data-lane", String(lane));
    });
  }

  function clearInline(el, props) {
    props.forEach(function (prop) {
      el.style[prop] = "";
    });
  }

  function textBounds(label) {
    var name = label.querySelector(".timeline__name") || label;
    var range = document.createRange();
    var rects;
    var bounds = null;
    var i;
    var rect;

    range.selectNodeContents(name);
    rects = range.getClientRects();

    for (i = 0; i < rects.length; i += 1) {
      rect = rects[i];
      if (rect.width === 0 && rect.height === 0) continue;
      if (!bounds) {
        bounds = {
          left: rect.left,
          right: rect.right,
          top: rect.top,
          bottom: rect.bottom,
        };
      } else {
        if (rect.left < bounds.left) bounds.left = rect.left;
        if (rect.right > bounds.right) bounds.right = rect.right;
        if (rect.top < bounds.top) bounds.top = rect.top;
        if (rect.bottom > bounds.bottom) bounds.bottom = rect.bottom;
      }
    }

    return bounds || label.getBoundingClientRect();
  }

  function placeDesktopLabel(item) {
    var track = item.querySelector(".timeline__track");
    var bar = item.querySelector(".timeline__bar");
    var label = item.querySelector(".timeline__label");
    var trackWidth = track.clientWidth;
    var barLeft = bar.offsetLeft;
    var barRight = bar.offsetLeft + bar.offsetWidth;
    var labelWidth;
    var spaceRight = trackWidth - barRight;
    var spaceLeft = barLeft;
    var need;
    var fitsRight;
    var fitsLeft;
    var placeRight;
    var free;
    var bounds;
    var barRect;
    var labelRect;
    var shift;

    label.style.whiteSpace = "nowrap";
    label.style.overflowWrap = "";
    label.style.maxWidth = "";
    label.style.width = "";
    labelWidth = label.offsetWidth;
    need = labelWidth + LABEL_GAP;
    fitsRight = spaceRight >= need;
    fitsLeft = spaceLeft >= need;

    if (fitsRight && fitsLeft) placeRight = spaceRight >= spaceLeft;
    else if (fitsRight) placeRight = true;
    else if (fitsLeft) placeRight = false;
    else placeRight = spaceRight >= spaceLeft;

    if (!fitsRight && !fitsLeft) {
      free = Math.max(0, (placeRight ? spaceRight : spaceLeft) - LABEL_GAP);
      label.style.whiteSpace = "normal";
      label.style.overflowWrap = "anywhere";
      label.style.maxWidth = free + "px";
      bounds = textBounds(label);
      labelWidth = Math.ceil(bounds.right - bounds.left);
      label.style.width = labelWidth + "px";
    }

    if (placeRight) {
      label.style.left = barRight + LABEL_GAP + "px";
    } else {
      label.style.left = Math.max(0, barLeft - LABEL_GAP - labelWidth) + "px";
    }

    bounds = textBounds(label);
    barRect = bar.getBoundingClientRect();
    labelRect = label.getBoundingClientRect();
    if (placeRight) {
      shift = barRect.right + LABEL_GAP - Math.min(bounds.left, labelRect.left);
    } else {
      shift = barRect.left - LABEL_GAP - Math.max(bounds.right, labelRect.right);
    }
    label.style.left = (parseFloat(label.style.left) || 0) + shift + "px";

    bounds = textBounds(label);
    barRect = bar.getBoundingClientRect();
    labelRect = label.getBoundingClientRect();
    if (
      Math.min(bounds.left, labelRect.left) < barRect.right &&
      Math.max(bounds.right, labelRect.right) > barRect.left
    ) {
      if (placeRight) {
        label.style.left = barRight + LABEL_GAP + "px";
      } else {
        label.style.left =
          Math.max(0, barLeft - LABEL_GAP - Math.max(bounds.right - bounds.left, labelRect.width)) + "px";
      }
    }

    track.style.minHeight = Math.max(41, label.offsetHeight + 10) + "px";
  }

  function layoutDesktop() {
    var years = root.querySelector(".timeline__years");
    root.classList.toggle("timeline--compact", years.clientWidth / AXIS_YEARS < 28);

    items.forEach(function (item) {
      var track = item.querySelector(".timeline__track");
      var bar = item.querySelector(".timeline__bar");
      var label = item.querySelector(".timeline__label");
      var span = yearSpan(item);

      item.removeAttribute("data-lane");
      track.style.minHeight = "";
      clearInline(bar, ["top", "height", "left", "width", "right"]);
      clearInline(label, ["top", "height", "left", "width", "right", "bottom", "maxWidth", "whiteSpace", "overflowWrap"]);
      label.classList.remove("is-vertical");

      bar.style.left = span.start * 100 + "%";
      bar.style.width = (span.end - span.start) * 100 + "%";
    });

    items.forEach(placeDesktopLabel);
  }

  function educationPeers(item, span) {
    return items.filter(function (other) {
      return (
        other.classList.contains("timeline__item--education") &&
        isConcurrent(span, yearSpan(other))
      );
    });
  }

  function bandCovered(item, band) {
    var education = item.classList.contains("timeline__item--education");
    var lane = Number(item.getAttribute("data-lane") || "0");

    return items.some(function (other) {
      var otherSpan;
      var otherEducation;
      var otherLane;

      if (other === item) return false;
      otherSpan = yearSpan(other);
      if (band < otherSpan.startBand || band >= otherSpan.endBand) return false;

      otherEducation = other.classList.contains("timeline__item--education");
      otherLane = Number(other.getAttribute("data-lane") || "0");

      if (education) return otherEducation && otherLane > lane;
      if (otherEducation) return true;
      return otherLane > lane;
    });
  }

  function firstOpenBand(item, span) {
    var band;
    for (band = span.startBand; band < span.endBand; band += 1) {
      if (!bandCovered(item, band)) return band;
    }
    return null;
  }

  function labelsOverlap(a, b) {
    return a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
  }

  function stackMobileLabels() {
    var placed = [];

    items.forEach(function (item) {
      var label = item.querySelector(".timeline__label");
      var rect = label.getBoundingClientRect();
      var guard = 0;

      while (
        guard < 12 &&
        placed.some(function (other) {
          return labelsOverlap(rect, other);
        })
      ) {
        var blocker = placed.filter(function (other) {
          return labelsOverlap(rect, other);
        })[0];
        label.style.top = label.offsetTop + (blocker.bottom - rect.top + 4) + "px";
        rect = label.getBoundingClientRect();
        guard += 1;
      }

      placed.push(rect);
    });
  }

  function layoutMobile() {
    root.classList.remove("timeline--compact");
    assignLanes("work");
    assignLanes("education");

    items.forEach(function (item) {
      var bar = item.querySelector(".timeline__bar");
      var label = item.querySelector(".timeline__label");
      var span = yearSpan(item);
      var lane = Number(item.getAttribute("data-lane") || "0");
      var education = item.classList.contains("timeline__item--education");
      var left = 0;
      var width = 100;
      var openBand;
      var peers;

      if (education) {
        peers = educationPeers(item, span);
        if (peers.length > 1) {
          width = 90 / peers.length;
          left = 10 + lane * width;
        } else {
          left = 10;
          width = 90;
        }
      }

      clearInline(bar, ["top", "height", "left", "width", "right"]);
      clearInline(label, ["top", "height", "left", "width", "right", "bottom", "maxWidth", "whiteSpace", "overflowWrap"]);
      label.classList.remove("is-vertical");

      bar.style.top = span.start * 100 + "%";
      bar.style.height = (span.end - span.start) * 100 + "%";
      bar.style.left = left + "%";
      bar.style.width = width + "%";

      openBand = firstOpenBand(item, span);
      label.style.top = ((openBand === null ? span.startBand : openBand) / AXIS_YEARS) * 100 + "%";
      label.style.left = left + "%";
      label.style.width = width + "%";
    });

    stackMobileLabels();
  }

  function layout() {
    if (desktop.matches) layoutDesktop();
    else layoutMobile();
  }

  layout();
  window.addEventListener("resize", layout);
  if (typeof desktop.addEventListener === "function") {
    desktop.addEventListener("change", layout);
  }
})();
