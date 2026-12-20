const wordDivs = document.querySelectorAll(".word");
const teamToggleButtons = document.querySelectorAll(".teamToggle");

function toggleTapped(e) {
  e.target.classList.toggle("tapped");
}

wordDivs.forEach((div) => {
  div.addEventListener("click", toggleTapped);
});

function toggleTeam(e) {
  const parent = e.target.parentElement;
  if (parent.classList.contains("neutral")) {
    parent.classList.remove("neutral");
    parent.classList.add("red-team");
  } else if (parent.classList.contains("red-team")) {
    parent.classList.remove("red-team");
    parent.classList.add("blue-team");
  } else if (parent.classList.contains("blue-team")) {
    parent.classList.remove("blue-team");
    parent.classList.add("game-over");
  } else if (parent.classList.contains("game-over")) {
    parent.classList.remove("game-over");
    parent.classList.add("neutral");
  }
}

teamToggleButtons.forEach((button) => {
  button.addEventListener("click", toggleTeam);
});
