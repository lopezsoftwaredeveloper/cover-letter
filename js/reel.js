(function () {
  var slot = document.getElementById("reel-slot");
  var reel = document.getElementById("reel");
  var video = document.getElementById("reel-video");
  var play = document.getElementById("reel-play");
  var mobile = window.matchMedia("(max-width: 800px)");

  if (!slot || !reel || !video || !play) return;

  function setPlaying(playing) {
    reel.classList.toggle("is-playing", playing);
    play.hidden = playing;
  }

  function startPlayback() {
    video.muted = false;
    var attempt = video.play();
    if (attempt && typeof attempt.catch === "function") {
      attempt.catch(function () {
        setPlaying(false);
      });
    }
  }

  play.addEventListener("click", function (event) {
    event.stopPropagation();
    startPlayback();
  });

  video.addEventListener("click", function () {
    if (video.paused) startPlayback();
    else video.pause();
  });

  video.addEventListener("play", function () {
    setPlaying(true);
  });

  video.addEventListener("pause", function () {
    setPlaying(false);
  });

  video.addEventListener("ended", function () {
    setPlaying(false);
  });

  function syncDock() {
    slot.style.minHeight = "";
    reel.classList.toggle("is-docked", mobile.matches);
  }

  syncDock();
  window.addEventListener("resize", syncDock);
  if (typeof mobile.addEventListener === "function") {
    mobile.addEventListener("change", syncDock);
  }
})();
