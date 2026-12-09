import { useState } from "react";

export default function AdminLogin({
  onSuccess,
  onBack,
}) {

  const [password, setPassword]
    = useState("");

  const PASSWORD =
    "echo2026";

  return (

    <div
      style={{
        textAlign: "center",
        marginTop: "80px",
      }}
    >

      <h2>
        研究モード
      </h2>

      <p>
        パスワードを入力してください
      </p>

      <input

        type="password"

        value={password}

        onChange={(e) =>
          setPassword(
            e.target.value
          )
        }

        style={{
          fontSize: "20px",
          padding: "10px",
        }}

      />

      <br />
      <br />

      <button

        onClick={() => {

          if (
            password === PASSWORD
          ) {

            onSuccess();

          }

          else {

            alert(
              "パスワードが違います"
            );

          }

        }}

      >

        ログイン

      </button>

      <button

        onClick={onBack}

        style={{
          marginLeft: "10px",
        }}

      >

        戻る

      </button>

    </div>

  );

}