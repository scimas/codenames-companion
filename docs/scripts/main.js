function toggleTapped(element, state, board) {
  if (element.classList.contains("wordcard")) {
    const tapped = element.classList.toggle("tapped");
    const indexOfWordCard = getWordCardIndex(element, board);
    state[indexOfWordCard].tapped = tapped;
    updateTeamWordList();
  }
}

function toggleTeam(element, state, board) {
  const parent = element.parentElement;
  let team = undefined;
  if (parent.classList.contains("neutral")) {
    parent.classList.remove("neutral");
    team = "red-team";
  } else if (parent.classList.contains("red-team")) {
    parent.classList.remove("red-team");
    team = "blue-team";
  } else if (parent.classList.contains("blue-team")) {
    parent.classList.remove("blue-team");
    team = "game-over";
  } else if (parent.classList.contains("game-over")) {
    parent.classList.remove("game-over");
    team = "neutral";
  }
  parent.classList.add(team);
  const indexOfWordCard = getWordCardIndex(parent, board);
  state[indexOfWordCard].team = team;
  updateTeamWordList();
}

function wordUpdated(element, state, board) {
  const wordCard = element.parentElement;
  const indexOfWordCard = getWordCardIndex(wordCard, board);
  state[indexOfWordCard].word = element.value;
  updateTeamWordList();
}

function updateFromState(state, wordCards, wordInputs, board) {
  state.forEach((elem, idx) => {
    if (elem.tapped) {
      toggleTapped(wordCards[idx], state, board);
    }
    const desiredTeam = elem.team;
    while (!(wordCards[idx].classList.contains(desiredTeam))) {
      toggleTeam(wordInputs[idx], state, board);
    }
    if (elem.word !== null) {
      wordInputs[idx].value = elem.word;
      wordUpdated(wordInputs[idx], state, board);
    }
  });
}

async function setQuery(state) {
  const serializedState = new TextEncoder().encode(JSON.stringify(state));
  const compressor = new CompressionStream("gzip");
  const compressionWriter = compressor.writable.getWriter();
  compressionWriter.write(serializedState);
  compressionWriter.close();
  const compressedReader = compressor.readable.getReader();
  let done = false;
  const output = [];
  while (!done) {
    const result = await compressedReader.read();
    if (result.value) {
      output.push(...result.value);
    }
    done = result.done;
  }
  const compressedState = new Uint8Array(output).toBase64();
  const searchParams = new URLSearchParams(window.location.search);
  searchParams.set("state", compressedState);
  const url = new URL(window.location.href)
  url.search = searchParams.toString();
  history.replaceState({}, "", url.href);
}

async function deserializeState(serializedState) {
  const decompressor = new DecompressionStream("gzip");
  const decompressionWriter = decompressor.writable.getWriter();
  decompressionWriter.write(Uint8Array.fromBase64(serializedState));
  decompressionWriter.close();
  const decompressedReader = decompressor.readable.getReader();
  let done = false;
  const output = [];
  while (!done) {
    const result = await decompressedReader.read();
    if (result.value) {
      output.push(...result.value);
    }
    done = result.done;
  }
  const decompressedString = new TextDecoder().decode(new Uint8Array(output));
  const state = JSON.parse(decompressedString);
  return state;
}

function getWordCardIndex(wordCard, board) {
  const indexOfWordCard = Array.prototype.indexOf.call(board.children, wordCard);
  return indexOfWordCard;
}

async function wordUpdatedListener(e, board, state) {
  wordUpdated(e.target, state, board);
  await setQuery(state);
}

async function toggleTappedListener(e, board, state) {
  toggleTapped(e.target, state, board);
  await setQuery(state);
}

async function toggleTeamListener(e, board, state) {
  toggleTeam(e.target, state, board);
  await setQuery(state);
}

function updateTeamWordList() {
  const list = document.querySelector("#teamWords");
  let team = undefined;
  if (list.classList.contains("neutral")) {
    team = "neutral";
  } else if (list.classList.contains("red-team")) {
    team = "red-team";
  } else if (list.classList.contains("blue-team")) {
    team = "blue-team";
  } else if (list.classList.contains("game-over")) {
    team = "game-over";
  }
  const teamInputs = document.querySelectorAll(`.${team}:not(.tapped) > input[type=text]`);
  let listElements = "";
  teamInputs.forEach((input) => {
    if (input.value != "") {
      listElements += `<li>${input.value}</li>`;
    }
  });
  list.innerHTML = listElements;
}

async function main() {
  const wordCards = document.querySelectorAll(".wordcard");
  const wordInputs = document.querySelectorAll(".wordinput");
  const teamToggleButtons = document.querySelectorAll(".teamToggle");
  const board = document.querySelector(".board");

  let state = [
    {"word": "", "team": "neutral", "tapped": false}, {"word": "", "team": "neutral", "tapped": false},
    {"word": "", "team": "neutral", "tapped": false}, {"word": "", "team": "neutral", "tapped": false},
    {"word": "", "team": "neutral", "tapped": false}, {"word": "", "team": "neutral", "tapped": false},
    {"word": "", "team": "neutral", "tapped": false}, {"word": "", "team": "neutral", "tapped": false},
    {"word": "", "team": "neutral", "tapped": false}, {"word": "", "team": "neutral", "tapped": false},
    {"word": "", "team": "neutral", "tapped": false}, {"word": "", "team": "neutral", "tapped": false},
    {"word": "", "team": "neutral", "tapped": false}, {"word": "", "team": "neutral", "tapped": false},
    {"word": "", "team": "neutral", "tapped": false}, {"word": "", "team": "neutral", "tapped": false},
    {"word": "", "team": "neutral", "tapped": false}, {"word": "", "team": "neutral", "tapped": false},
    {"word": "", "team": "neutral", "tapped": false}, {"word": "", "team": "neutral", "tapped": false},
    {"word": "", "team": "neutral", "tapped": false}, {"word": "", "team": "neutral", "tapped": false},
    {"word": "", "team": "neutral", "tapped": false}, {"word": "", "team": "neutral", "tapped": false},
    {"word": "", "team": "neutral", "tapped": false},
  ];

  // if state is given in URL try to recreate board from it
  const searchParams = new URLSearchParams(window.location.search);
  const serializedState = searchParams.get("state");
  if (serializedState !== null) {
    try {
      state = await deserializeState(serializedState);
      updateFromState(state, wordCards, wordInputs, board);
    } catch (e) {
      console.log("unable to set board from URL");
      console.log(e);
    }
  }

  wordInputs.forEach((input) => {
    input.addEventListener("input", async (e) => { await wordUpdatedListener(e, board, state); });
  });

  wordCards.forEach((card) => {
    card.addEventListener("click", async (e) => { await toggleTappedListener(e, board, state); });
  });

  teamToggleButtons.forEach((button) => {
    button.addEventListener("click", async (e) => { await toggleTeamListener(e, board, state); });
  });

  const teamWordsButton = document.querySelector("#teamWordsToggle");
  teamWordsButton.addEventListener("click", (e) => {
    const list = document.querySelector("#teamWords");
    const teamHeader = document.querySelector("#teamHeader");
    let team = undefined;
    let headerText = undefined;
    if (list.classList.contains("neutral")) {
      list.classList.remove("neutral");
      team = "red-team";
      headerText = "Red team's words";
    } else if (list.classList.contains("red-team")) {
      list.classList.remove("red-team");
      team = "blue-team";
      headerText = "Blue team's words";
    } else if (list.classList.contains("blue-team")) {
      list.classList.remove("blue-team");
      team = "game-over";
      headerText = "Game over word";
    } else if (list.classList.contains("game-over")) {
      list.classList.remove("game-over");
      team = "neutral";
      headerText = "Neutral words";
    }
    list.classList.add(team);
    teamHeader.innerText = headerText;
    updateTeamWordList();
  });
}

await main();
