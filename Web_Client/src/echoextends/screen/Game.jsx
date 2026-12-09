import { useState, useEffect } from "react";
import Board from "../components/Board";
import GameManager from "../logic/GameManager";
import Pannel from "../components/Pannel";
import { requestAIMove, sendResearchData } from "../api/AI_Client";
import { analyzeBoard } from "../logic/GroupAnalyzer" ;


function formatBoard(board) {

  return board
    .map(row =>
      row.join(", ")
    )
    .join("\n");

}

export default function Game({ 
  mode, aiType, firstPlayer,
  aiType1, aiType2,
  onRematch,onSettings,
  researchMode, researchData, setResearchData,
  researchFinished, setResearchFinished,
  researchRun, setResearchRun,
  researchLimit, setResearchLimit,

 }) {
  const [manager] = useState(() => new GameManager(7));
  const [resolvedFirstPlayer] = useState(() => {
    if (firstPlayer === "random") {
      return Math.random() < 0.5 ? "player" : "ai";
    }
    return firstPlayer;
  });

  // Player 1 is always the side that moves first.
  const aiPlayer =
    mode === "ai" ? (resolvedFirstPlayer === "ai" ? 1 : 2) : null;

  const [isPassing, setIsPassing] = useState(false); 
  const [passPlayer, setPassPlayer] = useState(null);
  const [board, setBoard] = useState(manager.board);
  const [player, setPlayer] = useState(manager.player);
  const [candidates, setCandidates] = useState(manager.candidates); //マス候補
  const [selectableEnemies, setSelectableEnemies] = useState(
    manager.selectableEnemies
  );
  const [winner, setWinner] = useState(manager.winner);
  const [aiError, setAIError] = useState("");
  const AI_DELAY = researchMode ? 10 : 2000;

  const [logs, setLogs] = useState([
    {
      type: "start",
      player: 1,
      text: "Player1は好きなマスを1マス選んでください",
    },
  ]);

  const addLog = (log) => {
    setLogs((prev) => [...prev, log]);
  };


  const [lastMoveCells, setLastMoveCells] = useState([]);

  
  



  useEffect(() => {

    if (mode !== "ai" && mode !== "aivsai" ) return;
    if (mode === "ai" && player !== aiPlayer) return;
    if (winner || isPassing || aiError) return;

    const currentAI = 
      mode === "aivsai" 
        ? (
          player === 1
          ? aiType1
          : aiType2
        )
        : aiType;

    requestAIMove(
      board, manager.player, currentAI, manager.isFirstTurn
    ).then((aiMove) => {

      
      
      if (!aiMove || aiMove.error) {
        setAIError("AIサーバーから有効な手を取得できませんでした。");
        return;
      }

      setTimeout(() => {
        const beforeBoard = manager.board.map(row => [...row]);
        const result = manager.handleAIMove(aiMove);
        const afterBoard = manager.board;

        const changed = [];

        for (let r = 0; r < afterBoard.length; r++) {
          for (let c = 0; c < afterBoard[r].length; c++) {

            if (beforeBoard[r][c] !== afterBoard[r][c]) {
              changed.push({ r, c });
            }

          }
        }

        setLastMoveCells(changed);
        setTimeout(() => {
          setLastMoveCells([]);
        }, 1000);

        if(changed.length > 0 && !researchMode){

          const cellsText = 
            changed
              .map(cell => `[${cell.r},${cell.c}]`)
              .join("と");

          const movedPlayer = 
            manager.player === 1
              ? 2 : 1;

          addLog({
            type: "move",
            player: movedPlayer,
            text: `Player${movedPlayer}が${cellsText}を塗りました`
          });
        }

        if (result?.error) {
          setAIError(result.error);
          return;
        }

        setBoard([...manager.board]);
        setPlayer(manager.player);
        setCandidates([...manager.candidates]);
        setSelectableEnemies([...manager.selectableEnemies]);

        if (result?.winner) {
          if(!researchMode){
            addLog({
              type: "winner",
              player: result.winner === "Player 1 の勝ち！" ? 1 : 2,

                text:
              
                  `${result.winner} \n`+
                  `-Player1 : ${p1}マス \n`+
                  `-Player2 : ${p2}マス`
              
            });
          }

          if (researchMode) {

            const analysis = analyzeBoard(manager.board);

            setResearchData(prev => {

              const next = structuredClone(prev);

              next.totalGames++;

              const winnerIsFirst =
                result.winner ===
                  "Player 1 の勝ち！";

              // 勝利数
              if (winnerIsFirst) {

                next.firstWins++;

              } else {

                next.secondWins++;

              }

              // グループ統計
              for (const key of [
                "center" ,
                "ring1",
                "ring2",
                "edge",
                "corner"
              ]) {

                if (winnerIsFirst) {

                  next.firstGroup[key] +=
                  analysis.player1[key];

                } else {

                  next.secondGroup[key] +=
                  analysis.player2[key];  

                }

              } 

              // 盤面統計
              for (let r = 0; r < 7; r++) {

                for (let c = 0; c < 7; c++) {

                  const cell = manager.board[r][c];

                  if (winnerIsFirst) {

                    if (cell === 1) {

                      next.firstWinBoard[r][c]++;

                    }

                    else if (cell === 2) {

                      next.secondLoseBoard[r][c]++;

                    }

                  }

                  else {

                    if (cell === 2) {

                      next.secondWinBoard[r][c]++;

                    }

                    else if (cell === 1) {

                      next.firstLoseBoard[r][c]++;

                    }

                  }

                }

              }

              // 100戦未満
              if (
                next.totalGames <
                researchLimit
              ) {
                setTimeout(() => {
                  

                  onRematch();

                }, 0);

              }

              // 100戦到達
              else {

                const fw = next.firstWins || 1;

                const sw = next.secondWins || 1;

                sendResearchData(

                  aiType1,
                  aiType2,

                  next

                ).catch(console.error);

                addLog({

                  type: "research",

                  text:

                  `=====研究結果=====

                  試行数:
                  ${next.totalGames}

                  先攻勝利:
                  ${next.firstWins}

                  後攻勝利:
                  ${next.secondWins}

                  【先攻勝利平均】

                  center : ${(next.firstGroup.center / fw).toFixed(2)}
                  ring1  : ${(next.firstGroup.ring1 / fw).toFixed(2)}
                  ring2  : ${(next.firstGroup.ring2 / fw).toFixed(2)}
                  edge   : ${(next.firstGroup.edge / fw).toFixed(2)}
                  corner : ${(next.firstGroup.corner / fw).toFixed(2)}

                  【後攻勝利平均】

                  center : ${(next.secondGroup.center / sw).toFixed(2)}
                  ring1  : ${(next.secondGroup.ring1 / sw).toFixed(2)}
                  ring2  : ${(next.secondGroup.ring2 / sw).toFixed(2)}
                  edge   : ${(next.secondGroup.edge / sw).toFixed(2)}
                  corner : ${(next.secondGroup.corner / sw).toFixed(2)}

                  【先攻勝利盤面】
                  ${formatBoard(next.firstWinBoard)}

                  【先攻敗北盤面】
                  ${formatBoard(next.firstLoseBoard)}

                  【後攻勝利盤面】
                  ${formatBoard(next.secondWinBoard)}

                  【後攻敗北盤面】
                  ${formatBoard(next.secondLoseBoard)}

                  `

                });

                setResearchFinished(true);
                setWinner("研究完了");

              }

              return next;

            });

          }


          if(!researchMode){
            setWinner(result.winner);
          }
          return;
        }

        // If the next player has no legal move, show pass and skip the turn.
        const passInfo = manager.updateSelectableEnemies();
        if (passInfo.pass) {
          setIsPassing(true);
          setPassPlayer(manager.player);

          const passPlayer = 
          manager.player;
          if(!researchMode){
            addLog({
              type: "pass",
              player: passPlayer,
              text: `Player${passPlayer}に有効手がないためパスしました`
            });
          }

          setTimeout(() => {
            manager.switchPlayer();
            manager.updateSelectableEnemies();
            setPlayer(manager.player);
            setSelectableEnemies([...manager.selectableEnemies]);

            setPassPlayer(null);
            setIsPassing(false);
          }, AI_DELAY);///////////////////////////////////////
        }

      }, AI_DELAY);/////////////////////////////////////////////////////
      
    });
  }, [
    player,
    board,
    mode,
    aiType,
    aiType1,
    aiType2,
    aiPlayer,
    isPassing,
    winner,
    aiError,
    manager,
    researchMode,
  ]);

  const countCells = () => {
    let p1 = 0;
    let p2 = 0;

    for (const row of board) {
      for (const cell of row) {
        if (cell === 1) p1++;
        if (cell === 2) p2++;
      }
    }

    return { p1, p2 };
  };

  const { p1, p2 } = countCells();

  

  const handleCellClick = (r, c) => {
    if (isPassing || winner || aiError) return;

    // Disable human input during the AI's turn, regardless of who moved first.
    if (mode === "ai" && player === aiPlayer) return;

    const beforeBoard =
      manager.board.map(row => [...row]);


    const result = manager.handleClick(r, c);


    const afterBoard = manager.board;

    const changed = [];

    for (let r = 0; r < afterBoard.length; r++) {
      for (let c = 0; c < afterBoard[r].length; c++) {

        if (beforeBoard[r][c] !== afterBoard[r][c]) {
          changed.push({ r, c });
        }

      }
    }

    setLastMoveCells(changed);
    setTimeout(() => {
      setLastMoveCells([]);
    },1000);

    if(changed.length > 0){

      const cellsText = 
        changed
          .map(cell => `[${cell.r},${cell.c}]`)
          .join("と");

        const movedPlayer = 
          manager.player === 1
            ? 2 : 1;

        addLog({
          type: "move",
          player: movedPlayer,
          text: `Player${movedPlayer}が${cellsText}を塗りました`
        });

    }

    setBoard([...manager.board]);
    setPlayer(manager.player);
    setCandidates([...manager.candidates]);
    setSelectableEnemies([...manager.selectableEnemies]);


    if (result?.winner) {

      addLog({
            type: "winner",
            player: result.winner === "Player 1 の勝ち！" ? 1 : 2,

            text:            
                `${result.winner} \n`+
                `-Player1 : ${countCells().p1}マス\n`+
                `-Player2 : ${countCells().p2}マス`
          });

      setWinner(result.winner);
      return;
    }

    const passInfo = manager.updateSelectableEnemies();
    if (passInfo.pass) {
      setPassPlayer(manager.player);
      setIsPassing(true);

      const passPlayer = 
          manager.player;
          addLog({
            type: "pass",
            player: passPlayer,
            text: `Player${passPlayer}に有効手がないためパスしました`
          });

      setTimeout(() => {
        manager.switchPlayer();
        manager.updateSelectableEnemies();
        setPlayer(manager.player);
        setSelectableEnemies([...manager.selectableEnemies]);
        setPassPlayer(null);
        setIsPassing(false);
      }, AI_DELAY);
    }
  };

  return (

    <div>
      {mode === "ai" && (
        <div
          style={{
            textAlign: "center",
            fontSize: "28px",
            fontWeight: "bold",
            marginBottom: "20px",
            color:
              (resolvedFirstPlayer === "player")
               ? "#FFD700"
               : "#1E90FF",
            textShadow: `
              -1px -1px 0 #000,
               1px -1px 0 #000,
              -1px  1px 0 #000,
               1px  1px 0 #000
            `,
          }}
        >
          あなたは
          {resolvedFirstPlayer === "player"
            ? "Player 1"
            : "Player 2"}
            です
        </div>
      )}

    <div
      style={{
        display: "flex",
        justifyContent: "center",
        alignItems: "flex-start",
        marginTop: "40px",
        gap: "40px",
      }}
    >
      <Board
        board={board}
        candidates={candidates}
        selectableEnemies={selectableEnemies}
        lastMoveCells={lastMoveCells}
        onCellClick={(r, c) => {
          if (!isPassing) handleCellClick(r, c);
        }}
      />

      <div>
        <Pannel
          player={player}
          p1={p1}
          p2={p2}
          isPassing={isPassing}
          passPlayer={passPlayer}
          winner={winner}
          setWinner={setWinner}
          mode={mode}
          aiType={aiType}
          aiType1={aiType1}
          aiType2={aiType2}
          logs={logs}

          onRematch={onRematch}
          onSettings={onSettings}

          researchMode={researchMode}
        />

        

        {aiError && (
          <p style={{ color: "red", width: "220px" }}>{aiError}</p>
        )}
      </div>
    </div>
  </div>
  );
}
