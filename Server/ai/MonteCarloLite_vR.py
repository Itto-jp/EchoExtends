import random

from ai.logic import (
    get_selectable_enemies,
    get_candidates,
    apply_move,
    check_winner,
)

DIRECTION_MAP = {
    "up": (-1, 0),
    "down": (1, 0),
    "left": (0, -1),
    "right": (0, 1),
}

PLAYOUTS = 30

def pass_move():

    return {
        "r": -1,
        "c": -1,
        "fromR": -1,
        "fromC": -1,
        "dir": [0, 0],
        "dist": 0,
    }

def get_all_moves(
    board,
    player
):

    moves = []

    enemies = get_selectable_enemies(
        board,
        player
    )

    for r, c in enemies:

        moves.extend(
            get_candidates(
                board,
                r,
                c
            )
        )

    return moves

def count_empty(board):

    total = 0

    for row in board:

        for cell in row:

            if cell is None:

                total += 1

    return total

def random_playout(
    board,
    current_player
):

    simulated = [
        row[:]
        for row in board
    ]

    player = current_player

    while True:

        winner = check_winner(
            simulated
        )

        if winner is not None:

            return winner
        
        moves = get_all_moves(
            simulated,
            player
        )

        if not moves:

            player = (
                2
                if player == 1
                else 1
            )

            continue

        move = random.choice(
            moves
        )

        move_for_apply = {

            "fromR":
                move["fromR"],

            "fromC":
                move["fromC"],

            "dir":
                DIRECTION_MAP[
                    move["direction"]
                ],

            "dist":
                move["distance"],
        }

        simulated = apply_move(
            simulated,
            move_for_apply,
            player
        )

        player = (
            2
            if player == 1
            else 1
        )

def montecarlo_lite_vr(
    board,
    turn,
    isFirstTurn
):

    size = len(board)

    if isFirstTurn:

        empties = [

            (r, c)

            for r in range(size)
            for c in range(size)

            if board[r][c] is None

        ]

        if not empties:

            return pass_move()

        r, c = random.choice(
            empties
        )

        return {

            "r": r,
            "c": c,

            "fromR": r,
            "fromC": c,

            "dir": [0, 0],
            "dist": 0,
        }

    moves = get_all_moves(
        board,
        turn
    )

    if not moves:

        return pass_move()

    best_move = None

    best_score = -1

    for move in moves:

        move_for_apply = {

            "fromR":
                move["fromR"],

            "fromC":
                move["fromC"],

            "dir":
                DIRECTION_MAP[
                    move["direction"]
                ],

            "dist":
                move["distance"],
        }

        simulated_board = apply_move(
                board,
                move_for_apply,
                turn
            )

        wins = 0