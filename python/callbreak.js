"use strict";

const suits = [
  { symbol: "♠", name: "spades", trump: true },
  { symbol: "♥", name: "hearts", trump: false },
  { symbol: "♦", name: "diamonds", trump: false },
  { symbol: "♣", name: "clubs", trump: false }
];
const ranks = ["2", "3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K", "A"];
const players = ["YOU", "PLAYER 2", "PLAYER 3", "PLAYER 4"];
const opponents = document.getElementById("opponents");
const leftPlayer = document.getElementById("leftPlayer");
const rightPlayer = document.getElementById("rightPlayer");
const trickElement = document.getElementById("trick");
const handElement = document.getElementById("hand");
const statusElement = document.getElementById("status");
const scoreLabel = document.getElementById("scoreLabel");
const bidSelect = document.getElementById("bid");
const startButton = document.getElementById("startButton");

let hands = [[], [], [], []];
let bids = [0, 0, 0, 0];
let scores = [0, 0, 0, 0];
let tricksWon = [0, 0, 0, 0];
let trick = [];
let currentPlayer = 0;
let dealStarted = false;
let gameOver = false;
let botTimer = null;

for (let bid = 1; bid <= 13; bid++) {
  const option = document.createElement("option");
  option.value = String(bid);
  option.textContent = String(bid);
  bidSelect.append(option);
}

function shuffledDeck() {
  const deck = suits.flatMap((suit, suitIndex) =>
    ranks.map((rank, rankIndex) => ({ suit: suit.symbol, suitIndex, rank, rankIndex }))
  );
  for (let index = deck.length - 1; index > 0; index--) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    [deck[index], deck[swapIndex]] = [deck[swapIndex], deck[index]];
  }
  return deck;
}

function cardText(card) {
  return `${card.rank}${card.suit}`;
}

function isRed(card) {
  return card.suit === "♥" || card.suit === "♦";
}

function renderPlayer(playerIndex) {
  const active = dealStarted && !gameOver && currentPlayer === playerIndex;
  const remaining = hands[playerIndex].length;
  const score = scores[playerIndex];
  const bid = bids[playerIndex];
  const text = dealStarted
    ? `${remaining} cards · Bid ${bid} · Tricks ${tricksWon[playerIndex]} · Score ${score}`
    : `Score ${score}`;
  return `<div class="player${active ? " active" : ""}"${active ? ' aria-current="true"' : ""}><strong>${players[playerIndex]}</strong><span>${text}</span></div>`;
}

function renderPlayers() {
  opponents.innerHTML = `${renderPlayer(1)}${renderPlayer(2)}${renderPlayer(3)}`;
  leftPlayer.innerHTML = renderPlayer(1);
  rightPlayer.innerHTML = renderPlayer(3);
}

function renderTrick() {
  if (!trick.length) {
    trickElement.innerHTML = '<div class="empty-trick">Cards played in this trick will appear here.</div>';
    return;
  }

  trickElement.innerHTML = trick.map(({ card, player }) =>
    `<div class="played-card${isRed(card) ? " red" : ""}"><strong>${cardText(card)}</strong><span class="card-owner">${players[player]}</span></div>`
  ).join("");
}

function canPlay(card, hand) {
  if (!trick.length) return true;
  const leadSuit = trick[0].card.suit;
  return card.suit === leadSuit || !hand.some(held => held.suit === leadSuit);
}

function renderHand() {
  handElement.replaceChildren();
  const isHumanTurn = dealStarted && !gameOver && currentPlayer === 0;

  hands[0].forEach((card, index) => {
    const button = document.createElement("button");
    const legal = canPlay(card, hands[0]);
    button.type = "button";
    button.className = `hand-card${isRed(card) ? " red" : ""}`;
    button.textContent = cardText(card);
    button.setAttribute("aria-label", `${card.rank} of ${suits[card.suitIndex].name}`);
    button.disabled = !isHumanTurn || !legal;
    button.addEventListener("click", () => playCard(0, index));
    handElement.append(button);
  });

  scoreLabel.textContent = `Tricks: ${tricksWon[0]} · Score: ${scores[0]}`;
}

function render() {
  renderPlayers();
  renderTrick();
  renderHand();
  bidSelect.disabled = dealStarted && !gameOver;
  startButton.textContent = dealStarted && !gameOver ? "IN PLAY" : "DEAL";
  startButton.disabled = dealStarted && !gameOver;
}

function startDeal() {
  if (botTimer) {
    clearTimeout(botTimer);
    botTimer = null;
  }

  const deck = shuffledDeck();
  hands = [[], [], [], []];
  deck.forEach((card, index) => hands[index % 4].push(card));
  hands.forEach(hand => hand.sort((a, b) => a.suitIndex - b.suitIndex || a.rankIndex - b.rankIndex));

  bids = [Number(bidSelect.value), 0, 0, 0];
  bids[1] = 1 + Math.floor(Math.random() * 5);
  bids[2] = 1 + Math.floor(Math.random() * 5);
  bids[3] = 1 + Math.floor(Math.random() * 5);
  tricksWon = [0, 0, 0, 0];
  trick = [];
  currentPlayer = 0;
  dealStarted = true;
  gameOver = false;
  statusElement.textContent = `Your bid is ${bids[0]}. Select a card to lead.`;
  render();
}

function cardStrength(card, leadSuit) {
  if (card.suit === "♠") return 100 + card.rankIndex;
  if (card.suit === leadSuit) return 50 + card.rankIndex;
  return card.rankIndex;
}

function finishTrick() {
  const leadSuit = trick[0].card.suit;
  const winner = trick.reduce((best, play) =>
    cardStrength(play.card, leadSuit) > cardStrength(best.card, leadSuit) ? play : best
  );
  tricksWon[winner.player]++;
  currentPlayer = winner.player;
  statusElement.textContent = `${players[winner.player]} won the trick.`;
  render();

  if (hands[0].length === 0) {
    finishDeal();
    return;
  }

  botTimer = setTimeout(() => {
    botTimer = null;
    trick = [];
    render();
    if (currentPlayer !== 0) playBotTurn();
  }, 650);
}

function finishDeal() {
  gameOver = true;
  dealStarted = false;
  for (let player = 0; player < players.length; player++) {
    const tricks = tricksWon[player];
    scores[player] += tricks >= bids[player]
      ? bids[player] + (tricks - bids[player]) * 0.1
      : -bids[player];
  }

  const highestScore = Math.max(...scores);
  const winners = players.filter((_, index) => scores[index] === highestScore);
  statusElement.textContent = `Deal over. ${winners.join(" and ")} ${winners.length > 1 ? "tie" : "win"} with ${highestScore.toFixed(1)} points. Deal again to play another round.`;
  render();
}

function playCard(player, handIndex) {
  if (player !== currentPlayer || gameOver) return;
  const card = hands[player][handIndex];
  if (!card || !canPlay(card, hands[player])) return;

  hands[player].splice(handIndex, 1);
  trick.push({ card, player });
  currentPlayer = (currentPlayer + 1) % players.length;

  if (trick.length === players.length) {
    render();
    botTimer = setTimeout(() => {
      botTimer = null;
      finishTrick();
    }, 500);
    return;
  }

  render();
  if (currentPlayer !== 0) playBotTurn();
}

function playBotTurn() {
  if (!dealStarted || gameOver || currentPlayer === 0 || botTimer) return;
  const player = currentPlayer;
  const legalCards = hands[player].filter(card => canPlay(card, hands[player]));
  const card = legalCards[Math.floor(Math.random() * legalCards.length)];
  const handIndex = hands[player].indexOf(card);
  botTimer = setTimeout(() => {
    botTimer = null;
    if (!dealStarted || gameOver || currentPlayer !== player) return;
    playCard(player, handIndex);
  }, 550);
}

startButton.addEventListener("click", startDeal);
render();
