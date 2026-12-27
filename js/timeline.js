(function () {
  var AXIS_START = 2015;
  var AXIS_YEARS = 12;
  var LABEL_GAP = 12.5;
  var BAND_REM = 6.6;
  var EMPTY_RATIO = 0.3;
  var root = document.getElementById("experience-timeline");
  var desktop = window.matchMedia("(min-width: 801px)");
  var axisBands = [];
  var axisOffsets = [];
  var axisTotal = 0;
  var bandBoosts = {};
  var mobileLabelGap = 4;
  var mobileBandPad = 10;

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

  function startsOverEarlierBar(item, span) {
    return items.some(function (other) {
      var otherSpan;
      if (other === item) return false;
      otherSpan = yearSpan(other);
      return otherSpan.startBand < span.startBand && otherSpan.endBand > span.startBand;
    });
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
      item.classList.remove("is-overlap");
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

  function labelHeight(item) {
    var rect = item.querySelector(".timeline__label").getBoundingClientRect();
    return Math.max(rect.height, 1);
  }

  function itemsStartingInYear(year) {
    return items.filter(function (item) {
      return Number(item.getAttribute("data-start")) === year;
    });
  }

  function measuredLabelHeight() {
    var height = 0;

    items.forEach(function (item) {
      height = Math.max(height, labelHeight(item));
    });

    return height || 38.61;
  }

  function measureMobileLabelGap() {
    var excelencia = null;
    var sanAntonio = null;
    var gap;

    items.forEach(function (item) {
      var name = item.querySelector(".timeline__name");
      var text = name ? name.textContent : "";
      if (text.indexOf("Excelencia Salud") === 0) excelencia = item;
      if (text.indexOf("San Antonio Salud") === 0) sanAntonio = item;
    });

    if (!excelencia || !sanAntonio) return mobileLabelGap;

    gap =
      sanAntonio.querySelector(".timeline__label").getBoundingClientRect().top -
      excelencia.querySelector(".timeline__label").getBoundingClientRect().bottom;

    return gap > 0 ? gap : mobileLabelGap;
  }

  function milestoneBandHeight(year, useMeasured) {
    var starters = itemsStartingInYear(year);
    var height = 0;
    var fallback = measuredLabelHeight() + mobileLabelGap + mobileBandPad;

    if (!useMeasured) return BAND_REM * remPx();
    if (!starters.length) return fallback;

    starters.forEach(function (item) {
      height += labelHeight(item) + mobileLabelGap;
    });

    return height + mobileBandPad;
  }

  function buildMobileAxis(useMeasured) {
    var marks = milestoneYears();
    var empty = BAND_REM * remPx() * EMPTY_RATIO;
    var i;
    var year;
    var height;

    axisBands = [];
    axisOffsets = [];
    axisTotal = 0;

    for (i = 0; i < AXIS_YEARS; i += 1) {
      year = AXIS_START + i;
      height = marks[year] ? milestoneBandHeight(year, useMeasured) : empty;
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
        return labelHeight(peer) + mobileLabelGap;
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
      var stack;
      var stackIndex;
      var metrics;

      if (education) {
        left = 15;
        width = 85;
      }

      item.classList.toggle("is-overlap", startsOverEarlierBar(item, span));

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
        label.style.top = axis.start * 100 + "%";
      }
    });
  }

  function stackMobileStartLabels(useLegacyPad) {
    var groups = {};
    var rootTop = itemsRoot.getBoundingClientRect().top;

    items.forEach(function (item) {
      var year = Number(item.getAttribute("data-start"));
      if (!groups[year]) groups[year] = [];
      groups[year].push(item);
    });

    Object.keys(groups).forEach(function (year) {
      var group = groups[year];
      var educationStack;
      var previous;
      var previousRect;
      var label;
      var rect;

      if (group.length < 2) return;

      educationStack =
        group[0].classList.contains("timeline__item--education") &&
        stackedEducation(group[0], yearSpan(group[0])).length > 1;
      if (educationStack) return;

      group[0].querySelector(".timeline__label").style.top =
        axisOffsets[Number(year) - AXIS_START] + "px";

      group.forEach(function (item, index) {
        if (index === 0) return;
        previous = group[index - 1].querySelector(".timeline__label");
        label = item.querySelector(".timeline__label");
        previousRect = previous.getBoundingClientRect();
        rect = label.getBoundingClientRect();

        if (useLegacyPad) {
          label.style.top = label.offsetTop + (previousRect.bottom - rect.top + 4) + "px";
        } else {
          label.style.top = previousRect.bottom - rootTop + mobileLabelGap + "px";
        }
      });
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
        needed += labelHeight(peer) + mobileLabelGap;
      });
      needed += mobileBandPad;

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
    mobileLabelGap = 4;
    assignLanes("work");
    assignLanes("education");
    buildMobileAxis(false);
    applyMobileAxis();
    placeMobileItems(false);
    stackMobileStartLabels(true);

    mobileLabelGap = measureMobileLabelGap();
    buildMobileAxis(true);
    applyMobileAxis();
    if (growStackedEducationYears()) {
      buildMobileAxis(true);
      applyMobileAxis();
    }
    placeMobileItems(true);
    stackMobileStartLabels(false);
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
