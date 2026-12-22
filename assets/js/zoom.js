// Initialize medium zoom.
$(document).ready(function () {
  medium_zoom = mediumZoom("[data-zoomable]", {
    background: getComputedStyle(document.documentElement).getPropertyValue("--global-bg-color") + "ee", // + 'ee' for trasparency.
  });

  // medium-zoom only handles images, so video previews get the same click-to-enlarge here.
  document.querySelectorAll("video[data-zoomable-video]").forEach((video) => {
    video.addEventListener("click", () => openVideoZoom(video));
  });
});

const VIDEO_ZOOM_MARGIN = 24;
const VIDEO_ZOOM_MAX_WIDTH = 1280;

function openVideoZoom(video) {
  const from = video.getBoundingClientRect();
  const aspect = video.videoWidth && video.videoHeight ? video.videoWidth / video.videoHeight : from.width / from.height;
  const width = Math.min(window.innerWidth - 2 * VIDEO_ZOOM_MARGIN, (window.innerHeight - 2 * VIDEO_ZOOM_MARGIN) * aspect, VIDEO_ZOOM_MAX_WIDTH);
  const height = width / aspect;
  const left = (window.innerWidth - width) / 2;
  const top = (window.innerHeight - height) / 2;

  const overlay = document.createElement("div");
  overlay.className = "video-zoom-overlay";
  overlay.style.background = getComputedStyle(document.documentElement).getPropertyValue("--global-bg-color") + "ee";

  const big = video.cloneNode(true);
  big.removeAttribute("data-zoomable-video");
  big.className = "video-zoom-video";
  Object.assign(big.style, { left: left + "px", top: top + "px", width: width + "px", height: height + "px" });
  // Start exactly over the thumbnail, then animate to the centre.
  const scale = from.width / width;
  big.style.transform = `translate(${from.left - left}px, ${from.top - top}px) scale(${scale})`;

  document.body.append(overlay, big);
  big.currentTime = video.currentTime;
  big.play().catch(() => {});
  video.style.visibility = "hidden";

  requestAnimationFrame(() =>
    requestAnimationFrame(() => {
      overlay.classList.add("open");
      big.style.transform = "none";
    })
  );

  let closed = false;
  const close = () => {
    if (closed) return;
    closed = true;
    const to = video.getBoundingClientRect();
    big.style.transform = `translate(${to.left - left}px, ${to.top - top}px) scale(${to.width / width})`;
    overlay.classList.remove("open");
    window.removeEventListener("scroll", close);
    document.removeEventListener("keydown", onKey);
    const finish = () => {
      video.style.visibility = "";
      overlay.remove();
      big.remove();
    };
    big.addEventListener("transitionend", finish, { once: true });
    setTimeout(finish, 400); // in case transitionend never fires
  };
  const onKey = (e) => {
    if (e.key === "Escape") close();
  };

  overlay.addEventListener("click", close);
  big.addEventListener("click", close);
  window.addEventListener("scroll", close, { passive: true });
  document.addEventListener("keydown", onKey);
}
