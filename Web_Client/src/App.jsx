import { useState } from "react";

import Title from "./echoextends/screen/Title";
import Game from "./echoextends/screen/Game";
import AISelect from "./echoextends/screen/AISelect";
import FirstPlayerSelect from "./echoextends/screen/FirstPlayerSelect";
import AIvsAISelect from "./echoextends/screen/AIvsAISelect";
import AdminLogin from "./echoextends/screen/AdminLogin";


const createEmptyBoardStat = () =>
  Array.from(
    { length: 7 },
    () => Array(7).fill(0)
  );

const createResearchData = () => ({

  totalGames: 0,

  firstWins: 0,
  secondWins: 0,

  firstGroup: {
    center: 0,
    ring1: 0,
    ring2: 0,
    edge: 0,
    corner: 0,
  },

  secondGroup: {
    center: 0,
    ring1: 0,
    ring2: 0,
    edge: 0,
    corner: 0,
  },

  firstWinBoard:
    createEmptyBoardStat(),

  firstLoseBoard:
    createEmptyBoardStat(),

  secondWinBoard:
    createEmptyBoardStat(),

  secondLoseBoard:
    createEmptyBoardStat(),

});

export default function App() {

  const [screen, setScreen] =
    useState("title");

  const [mode, setMode] =
    useState(null);

  const [aiType, setAIType] =
    useState(null);

  const [firstPlayer,
    setFirstPlayer]
      = useState(null);

  const [aiType1,
    setAIType1]
      = useState("random");

  const [aiType2,
    setAIType2]
      = useState("random");

  const [gameKey,
    setGameKey]
      = useState(0);

  const [researchMode,
    setResearchMode]
      = useState(false);

  const [researchRun,
    setResearchRun]
      = useState(0);

  const [researchData,
    setResearchData]
      = useState(
          createResearchData()
        );

  const[ researchLimit, setResearchLimit] = useState(100);

  const [researchFinished, setResearchFinished] = useState(false);

  // タイトル

  if (screen === "title") {

    return (

      <Title

        onSelectMode={(selectedMode) => {

          setMode(selectedMode);

          if (selectedMode === "ai") {

            setResearchMode(false);

            setScreen("aiSelect");

          }

          else if (
            selectedMode === "aivsai"
          ) {

            setResearchMode(false);

            setScreen(
              "aivsaiSelect"
            );

          }

          else if (
            selectedMode === "research"
          ) {

            setScreen("adminLogin");

          }

          else {

            setResearchMode(false);

            setScreen("game");

          }

        }}

      />

    );

  }

  // AI選択

  if (screen === "aiSelect") {

    return (

      <AISelect
        onSelectAIType={(type) => {

          setAIType(type);

          setScreen(
            "firstPlayerSelect"
          );

        }}
      />

    );

  }

  // 先攻後攻選択

  if (
    screen ===
    "firstPlayerSelect"
  ) {

    return (

      <FirstPlayerSelect

        onSelect={(fp) => {

          setFirstPlayer(fp);

          setScreen("game");

        }}

      />

    );

  }

  // AIvsAI設定

  if (
    screen ===
    "aivsaiSelect"
  ) {

    return (

      <AIvsAISelect

        researchMode={
          researchMode
        }

        onStart={(
          p1AI,
          p2AI,
          limit
        ) => {

          setAIType1(p1AI);

          setAIType2(p2AI);

          setResearchLimit(limit);

          setScreen("game");

        }}

      />

    );

  }

  // ゲーム

  if (screen === "game") {

    return (

      <div
        style={{
          display: "flex",
          justifyContent:
            "center",
          marginTop: "40px",
        }}
      >

        <Game

          key={gameKey}

          mode={mode}

          aiType={aiType}

          aiType1={aiType1}

          aiType2={aiType2}

          firstPlayer={
            firstPlayer
          }

          researchMode={
            researchMode
          }

          researchData={
            researchData
          }

          setResearchData={
            setResearchData
          }

          reserchFinished={researchFinished}
          setResearchFinished={setResearchFinished}

          researchRun={
            researchRun
          }

          setResearchRun={
            setResearchRun
          }

          researchLimit={researchLimit}
          setResearchLimit={setResearchLimit}

          onRematch={() => {

            if(researchFinished){
              setResearchData(
                createResearchData()
              );
              setResearchFinished(false);
            }

            setGameKey(
              prev => prev + 1
            );

          }}

          onSettings={() => {

            if (
              mode === "local"
            ) {

              setScreen(
                "title"
              );

            }

            else if (
              mode === "ai"
            ) {

              setScreen(
                "aiSelect"
              );

            }

            else if (
              mode === "aivsai"
            ) {

              setResearchMode(
                false
              );

              setScreen(
                "aivsaiSelect"
              );

            }

          }}

        />

      </div>

    );

  }

  if (
    screen === "adminLogin"
  ) {

    return (

      <AdminLogin

        onSuccess={() => {

          setMode("aivsai");

          setResearchMode(true);

          setResearchRun(0);

          setResearchData(createResearchData());

          setScreen("aivsaiSelect");
        }}

        onBack={() => {

          setScreen("title");
        }}

      />

    );

  }

  return null;

}