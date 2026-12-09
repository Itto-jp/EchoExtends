from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from fastapi.middleware.cors import CORSMiddleware

from pathlib import Path
import json

from ai.RandomAI import random_ai
from ai.GreedyAI import greedy_ai

from ai.MonteCarloLite_vR import (
    montecarlo_lite_vr
)



origins = [
    "https://echoextends.netlify.app",
    "http://localhost:5173",
]

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ------------------------
# AI対戦用
# ------------------------

class MoveRequest(BaseModel):
    board: list
    turn: int
    aiType: str
    isFirstTurn: bool


@app.post("/ai/move")
def ai_move(req: MoveRequest):

    if req.aiType == "random":
        return random_ai(
            req.board,
            req.turn,
            req.isFirstTurn
        )

    if req.aiType == "greedy":
        return greedy_ai(
            req.board,
            req.turn,
            req.isFirstTurn
        )

    if req.aiType == "mclite":

        return montecarlo_lite_vr(

            req.board,

            req.turn,

            req.isFirstTurn

    )

    raise HTTPException(
        status_code=400,
        detail="unknown aiType"
    )


# ------------------------
# 研究データ保存用
# ------------------------

class ResearchRequest(BaseModel):

    ai1: str
    ai2: str

    totalGames: int

    firstWins: int
    secondWins: int

    firstGroup: dict
    secondGroup: dict

    firstWinBoard: list
    firstLoseBoard: list

    secondWinBoard: list
    secondLoseBoard: list


RESEARCH_DIR = Path("research")

RESEARCH_DIR.mkdir(
    exist_ok=True
)


def merge_board(old_board, new_board):

    for r in range(7):

        for c in range(7):

            old_board[r][c] += \
                new_board[r][c]


@app.post("/research/update")
def update_research(
    req: ResearchRequest
):

    filename = (
        RESEARCH_DIR
        / f"{req.ai1}_vs_{req.ai2}.json"
    )

    # 新規作成
    if not filename.exists():

        with open(
            filename,
            "w",
            encoding="utf-8"
        ) as f:

            json.dump(
                req.dict(),
                f,
                ensure_ascii=False,
                indent=2
            )

        return {
            "status": "created",
            "file": str(filename)
        }

    # 読み込み
    with open(
        filename,
        encoding="utf-8"
    ) as f:

        current = json.load(f)

    # 累積
    current["totalGames"] += \
        req.totalGames

    current["firstWins"] += \
        req.firstWins

    current["secondWins"] += \
        req.secondWins

    # グループ統計
    for key in [
        "center",
        "ring1",
        "ring2",
        "edge",
        "corner"
    ]:

        current["firstGroup"][key] += \
            req.firstGroup[key]

        current["secondGroup"][key] += \
            req.secondGroup[key]

    # 盤面統計
    merge_board(
        current["firstWinBoard"],
        req.firstWinBoard
    )

    merge_board(
        current["firstLoseBoard"],
        req.firstLoseBoard
    )

    merge_board(
        current["secondWinBoard"],
        req.secondWinBoard
    )

    merge_board(
        current["secondLoseBoard"],
        req.secondLoseBoard
    )

    # 保存
    with open(
        filename,
        "w",
        encoding="utf-8"
    ) as f:

        json.dump(
            current,
            f,
            ensure_ascii=False,
            indent=2
        )

    return {
        "status": "updated",
        "file": str(filename)
    }


# ------------------------
# 動作確認用
# ------------------------

@app.get("/")
def root():

    return {
        "status": "running"
    }