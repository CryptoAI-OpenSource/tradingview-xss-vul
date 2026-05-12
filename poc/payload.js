window.__xss_result = {
  executed: true,
  cookie: document.cookie,
  origin: window.location.origin || "local-file"
};

document.body.setAttribute("data-pwned", "yes");

var marker = document.getElementById("result");
if (marker) {
  marker.textContent = "payload.js executed";
}
