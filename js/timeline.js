(function () {
  var AXIS_START = 2015;
  var AXIS_YEARS = 12;
  var LABEL_GAP = 25;
  var BAND_REM = 6.6;
  var EMPTY_RATIO = 0.3;
  var root = document.getElementById("experience-timeline");
  var desktop = window.matchMedia("(min-width: 801px)");
  var axisBands = [];
  var axisOffsets = [];
  var axisTotal = 0;
  var bandBoosts = {};

  if (!root) return;

  var items = Array.prototype.slice.call(root.querySelectorAll(".timeline__item"));
  var yearLabels = Array.prototype.slice.call(root.querySelectorAll(".timeline__years span"));
  var itemsRoot = root.querySelector(".timeline__items");

  function yearSpan(item) {
    var startYear = Number(item.getAttribute("data-start"));
    var endYear = Number(item.getAttribute("data-end"));
    var current = item.getAttribute("data-current") === "true";
    var endExclusive = item.getAttribute("data-end-exclusive") === "true";
    var startBand = startYear - AXIS_START;
    var endBand = current
      ? AXIS_YEARS
      : endExclusive
        ? endYear - AXIS_START
        : endYear - AXIS_START + 1;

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

  function resetMobileAxis() {
    itemsRoot.style.height = "";
    yearLabels.forEach(function (label) {
      label.style.height = "";
      label.style.flex = "";
    });
  }

  function layoutDesktop() {
    var years = root.querySelector(".timeline__years");
    resetMobileAxis();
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

  function stackedEducation(item, span) {
    return items.filter(function (other) {
      var otherSpan;
      if (!other.classList.contains("timeline__item--education")) return false;
      otherSpan = yearSpan(other);
      return otherSpan.startBand === span.startBand && otherSpan.endBand === span.endBand;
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
    var fallback = null;
    var labelHeight = item.querySelector(".timeline__label").offsetHeight;

    for (band = span.startBand; band < span.endBand; band += 1) {
      if (bandCovered(item, band)) continue;
      if (fallback === null) fallback = band;
      if (!axisBands.length || axisBands[band] >= labelHeight) return band;
    }

    return fallback;
  }

  function labelsOverlap(a, b) {
    return a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
  }

  function stackMobileLabels() {
    var placed = [];

    items.forEach(function (item) {
      var label = item.querySelector(".timeline__label");
      var span = yearSpan(item);
      var stacked =
        item.classList.contains("timeline__item--education") &&
        stackedEducation(item, span).length > 1;
      var rect = label.getBoundingClientRect();
      var guard = 0;

      if (stacked) {
        placed.push(rect);
        return;
      }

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

  function remPx() {
    return parseFloat(window.getComputedStyle(document.documentElement).fontSize) || 16;
  }

  function milestoneYears() {
    var marks = {};

    items.forEach(function (item) {
      marks[Number(item.getAttribute("data-start"))] = true;
      marks[Number(item.getAttribute("data-end"))] = true;
    });

    return marks;
  }

  function buildMobileAxis() {
    var marks = milestoneYears();
    var full = BAND_REM * remPx();
    var empty = full * EMPTY_RATIO;
    var i;
    var year;
    var height;

    axisBands = [];
    axisOffsets = [];
    axisTotal = 0;

    for (i = 0; i < AXIS_YEARS; i += 1) {
      year = AXIS_START + i;
      height = marks[year] ? full : empty;
      if (bandBoosts[year]) height = Math.max(height, bandBoosts[year]);
      axisOffsets.push(axisTotal);
      axisBands.push(height);
      axisTotal += height;
    }
  }

  function applyMobileAxis() {
    itemsRoot.style.height = axisTotal + "px";
    yearLabels.forEach(function (label, index) {
      label.style.flex = "0 0 auto";
      label.style.height = axisBands[index] + "px";
    });
  }

  function axisStart(band) {
    return axisOffsets[band] / axisTotal;
  }

  function axisEnd(band) {
    if (band >= AXIS_YEARS) return 1;
    return (axisOffsets[band] + axisBands[band]) / axisTotal;
  }

  function spanOnAxis(span) {
    return {
      start: axisStart(span.startBand),
      end: span.current ? 1 : axisEnd(span.endBand - 1),
    };
  }

  function stackedBarMetrics(stack, span, useMeasured) {
    var stackTop = axisOffsets[span.startBand];
    var stackHeight = 0;
    var band;
    var mins;
    var sum = 0;
    var extra;
    var heights;
    var i;

    for (band = span.startBand; band < span.endBand; band += 1) {
      stackHeight += axisBands[band];
    }

    if (!useMeasured) {
      heights = stack.map(function () {
        return stackHeight / stack.length;
      });
    } else {
      mins = stack.map(function (peer) {
        return Math.max(peer.querySelector(".timeline__label").offsetHeight, 1);
      });
      mins.forEach(function (height) {
        sum += height;
      });
      extra = Math.max(0, stackHeight - sum);
      heights = mins.map(function (height) {
        return height + extra / stack.length;
      });
    }

    return {
      top: stackTop,
      heights: heights,
      offsetFor: function (index) {
        var value = 0;
        for (i = 0; i < index; i += 1) value += heights[i];
        return value;
      },
    };
  }

  function placeMobileItems(useMeasured) {
    items.forEach(function (item) {
      var bar = item.querySelector(".timeline__bar");
      var label = item.querySelector(".timeline__label");
      var span = yearSpan(item);
      var axis = spanOnAxis(span);
      var education = item.classList.contains("timeline__item--education");
      var left = 0;
      var width = 100;
      var openBand;
      var stack;
      var stackIndex;
      var metrics;

      if (education) {
        left = 10;
        width = 90;
      }

      clearInline(bar, ["top", "height", "left", "width", "right"]);
      clearInline(label, ["top", "height", "left", "width", "right", "bottom", "maxWidth", "whiteSpace", "overflowWrap"]);
      label.classList.remove("is-vertical");

      bar.style.left = left + "%";
      bar.style.width = width + "%";
      label.style.left = left + "%";
      label.style.width = width + "%";

      stack = education ? stackedEducation(item, span) : [];
      if (stack.length > 1) {
        stackIndex = stack.indexOf(item);
        metrics = stackedBarMetrics(stack, span, useMeasured);
        bar.style.top = ((metrics.top + metrics.offsetFor(stackIndex)) / axisTotal) * 100 + "%";
        bar.style.height = (metrics.heights[stackIndex] / axisTotal) * 100 + "%";
        label.style.top = bar.style.top;
      } else {
        bar.style.top = axis.start * 100 + "%";
        bar.style.height = (axis.end - axis.start) * 100 + "%";
        openBand = firstOpenBand(item, span);
        label.style.top = axisStart(openBand === null ? span.startBand : openBand) * 100 + "%";
      }
    });
  }

  function growStackedEducationYears() {
    var groups = {};
    var changed = false;

    items.forEach(function (item) {
      var span = yearSpan(item);
      var stack;
      var key;
      var year;
      var needed = 0;
      var current;

      if (!item.classList.contains("timeline__item--education")) return;
      stack = stackedEducation(item, span);
      if (stack.length < 2) return;

      key = span.startBand + ":" + span.endBand;
      if (groups[key]) return;
      groups[key] = true;

      stack.forEach(function (peer) {
        needed += peer.querySelector(".timeline__label").offsetHeight;
      });

      year = AXIS_START + span.startBand;
      current = 0;
      for (var band = span.startBand; band < span.endBand; band += 1) {
        current += axisBands[band];
      }

      if (needed > current + 0.5) {
        bandBoosts[year] = needed;
        changed = true;
      }
    });

    return changed;
  }

  function layoutMobile() {
    root.classList.remove("timeline--compact");
    bandBoosts = {};
    assignLanes("work");
    assignLanes("education");
    buildMobileAxis();
    applyMobileAxis();
    placeMobileItems(false);

    growStackedEducationYears();
    buildMobileAxis();
    applyMobileAxis();
    placeMobileItems(true);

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
