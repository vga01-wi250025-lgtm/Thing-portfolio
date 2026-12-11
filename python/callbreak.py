```python
import pygame
import random
import sys

pygame.init()

# Screen
WIDTH, HEIGHT = 1100, 750
screen = pygame.display.set_mode((WIDTH, HEIGHT))
pygame.display.set_caption("CALL BREAK - TAASH GAME")

clock = pygame.time.Clock()

# Colors
GREEN = (0, 100, 55)
DARK_GREEN = (0, 65, 35)
WHITE = (255, 255, 255)
BLACK = (20, 20, 20)
RED = (210, 20, 40)
GOLD = (255, 200, 50)

font = pygame.font.SysFont("arial", 25)
big_font = pygame.font.SysFont("arial", 42, bold=True)

# Cards
suits = ["♠", "♥", "♦", "♣"]
ranks = ["2", "3", "4", "5", "6", "7",
         "8", "9", "10", "J", "Q", "K", "A"]

deck = [(s, r) for s in suits for r in ranks]

random.shuffle(deck)

players = [[], [], [], []]

for i, card in enumerate(deck):
    players[i % 4].append(card)

for hand in players:
    hand.sort(key=lambda c: (suits.index(c[0]), ranks.index(c[1])))

# Game variables
current_player = 0
played_cards = []
scores = [0, 0, 0, 0]
trump = "♠"
round_number = 1
game_over = False

# Text function
def draw_text(text, x, y, color=WHITE, font_type=font):
    img = font_type.render(str(text), True, color)
    screen.blit(img, (x, y))

# Draw card
def draw_card(card, x, y, selected=False):
    color = RED if card[0] in ["♥", "♦"] else BLACK

    rect = pygame.Rect(x, y, 65, 95)

    pygame.draw.rect(screen, WHITE, rect, border_radius=8)
    pygame.draw.rect(screen, GOLD if selected else BLACK,
                     rect, 3 if selected else 1, border_radius=8)

    draw_text(card[1], x + 8, y + 5, color)
    draw_text(card[0], x + 8, y + 35, color)

# Main game
def main():
    global current_player, played_cards, game_over

    selected_card = None
    message = "Your Turn! Select a card."

    running = True

    while running:

        screen.fill(GREEN)

        # Background
        pygame.draw.rect(screen, DARK_GREEN,
                         (250, 170, 600, 400), border_radius=30)

        draw_text("CALL BREAK", 420, 20, GOLD, big_font)
        draw_text("TRUMP: ♠ SPADE", 20, 25, GOLD)
        draw_text(f"ROUND: {round_number}", 900, 25)

        # Players
        draw_text("YOU", 490, 600, GOLD)
        draw_text("PLAYER 2", 20, 320)
        draw_text("PLAYER 3", 490, 130)
        draw_text("PLAYER 4", 900, 320)

        # Scores
        for i, score in enumerate(scores):
            draw_text(f"P{i+1}: {score}", 20 + i * 150, 80)

        # Opponent cards
        for i in range(1, 4):
            draw_text(f"{len(players[i])} Cards", 
                      20 if i == 1 else 490 if i == 2 else 900,
                      350 if i != 2 else 165)

        # Played cards
        for i, item in enumerate(played_cards):
            card, player = item

            positions = [
                (500, 390),
                (350, 310),
                (500, 220),
                (650, 310)
            ]

            x, y = positions[player]
            draw_card(card, x, y)

        # Player cards
        card_positions = []

        hand = players[0]

        start_x = (WIDTH - len(hand) * 48) // 2

        for i, card in enumerate(hand):
            x = start_x + i * 48
            y = 630

            if selected_card == i:
                y -= 20

            card_positions.append((x, y))

            draw_card(card, x, y, selected_card == i)

        draw_text(message, 350, 570, GOLD)

        # Events
        for event in pygame.event.get():

            if event.type == pygame.QUIT:
                pygame.quit()
                sys.exit()

            if event.type == pygame.MOUSEBUTTONDOWN:

                if current_player == 0 and not game_over:

                    mx, my = pygame.mouse.get_pos()

                    for i, (x, y) in enumerate(card_positions):

                        rect = pygame.Rect(x, y, 65, 95)

                        if rect.collidepoint(mx, my):
                            selected_card = i

                    if selected_card is not None:

                        card = players[0].pop(selected_card)

                        played_cards.append((card, 0))

                        selected_card = None

                        current_player = 1

                        message = "Computer is playing..."

        # Computer turns
        if current_player != 0 and not game_over:

            pygame.display.flip()
            pygame.time.delay(700)

            hand = players[current_player]

            if hand:

                card = random.choice(hand)

                hand.remove(card)

                played_cards.append((card, current_player))

            current_player += 1

            if current_player > 3:

                # Find winner of trick
                lead_suit = played_cards[0][0][0]

                def card_value(card):
                    return ranks.index(card[1])

                winner = 0
                best_score = -1

                for card, player in played_cards:

                    suit, rank = card

                    if suit == trump:
                        value = 100 + card_value(card)

                    elif suit == lead_suit:
                        value = 50 + card_value(card)

                    else:
                        value = card_value(card)

                    if value > best_score:
                        best_score = value
                        winner = player

                scores[winner] += 1

                message = f"PLAYER {winner + 1} WON THE TRICK!"

                played_cards = []

                current_player = 0

                if not players[0]:
                    game_over = True
                    message = "GAME OVER!"

        if game_over:
            winner = scores.index(max(scores))
            draw_text(
                f"WINNER: PLAYER {winner + 1}",
                350, 450, GOLD, big_font
            )

        pygame.display.flip()
        clock.tick(60)


main()
```