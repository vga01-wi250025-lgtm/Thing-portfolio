import tkinter as tk
import random

WIDTH = 600
HEIGHT = 400
SIZE = 20
SPEED = 120

class SnakeGame:
    def __init__(self, root):
        self.root = root
        self.root.title("🐍 Snake Game")

        self.canvas = tk.Canvas(
            root,
            width=WIDTH,
            height=HEIGHT,
            bg="black"
        )
        self.canvas.pack()
        self.canvas.focus_set()

        self.score = 0
        self.direction = "Right"

        self.snake = [(100, 100), (80, 100), (60, 100)]
        self.food = self.new_food()

        self.root.bind("<KeyPress>", self.change_direction)

        self.update_game()

    def new_food(self):
        while True:
            x = random.randint(0, (WIDTH // SIZE) - 1) * SIZE
            y = random.randint(0, (HEIGHT // SIZE) - 1) * SIZE
            if (x, y) not in self.snake:
                return (x, y)

    def change_direction(self, event):
        new = event.keysym

        if new == "Up" and self.direction != "Down":
            self.direction = "Up"
        elif new == "Down" and self.direction != "Up":
            self.direction = "Down"
        elif new == "Left" and self.direction != "Right":
            self.direction = "Left"
        elif new == "Right" and self.direction != "Left":
            self.direction = "Right"

    def move(self):
        x, y = self.snake[0]

        if self.direction == "Up":
            y -= SIZE
        elif self.direction == "Down":
            y += SIZE
        elif self.direction == "Left":
            x -= SIZE
        elif self.direction == "Right":
            x += SIZE

        new_head = (x, y)

        if (
            x < 0 or x >= WIDTH or
            y < 0 or y >= HEIGHT or
            new_head in self.snake
        ):
            self.game_over()
            return False

        self.snake.insert(0, new_head)

        if new_head == self.food:
            self.score += 1
            self.food = self.new_food()
        else:
            self.snake.pop()

        return True

    def draw(self):
        self.canvas.delete("all")

        for x, y in self.snake:
            self.canvas.create_rectangle(
                x, y,
                x + SIZE,
                y + SIZE,
                fill="lime",
                outline="green"
            )

        fx, fy = self.food

        self.canvas.create_oval(
            fx, fy,
            fx + SIZE,
            fy + SIZE,
            fill="red"
        )

        self.canvas.create_text(
            70,
            20,
            text=f"Score: {self.score}",
            fill="white",
            font=("Arial", 14, "bold")
        )

    def update_game(self):
        if self.move():
            self.draw()
            self.root.after(SPEED, self.update_game)

    def game_over(self):
        self.canvas.delete("all")

        self.canvas.create_text(
            WIDTH // 2,
            HEIGHT // 2,
            text=f"GAME OVER\n\nScore: {self.score}",
            fill="white",
            font=("Arial", 24, "bold")
        )

root = tk.Tk()
game = SnakeGame(root)
root.mainloop()