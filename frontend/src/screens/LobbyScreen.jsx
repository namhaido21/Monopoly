import React from "react";

function LobbyScreen({ room, players, myId, socket }) {
    return (
        <div style={{ padding: "20px", textAlign: "center" }}>
            <h1>Monopoly Online</h1>
            <h2>Phòng: {room}</h2>

            <h3>Người chơi ({players.length}/4)</h3>
            <ul style={{ listStyle: "none", padding: 0 }}>
                {players.map((player) => (
                    <li key={player.id} style={{ margin: "10px 0", fontSize: "18px" }}>
                        {player.name}
                        {player.id === myId ? " (Bạn)" : ""}
                        {player.disconnected ? " 🔴" : " 🟢"}
                    </li>
                ))}
            </ul>

            <button
                disabled={players.length < 2}
                onClick={() => socket.emit("start-game", room)}
                style={{ padding: "10px 20px", fontSize: "18px", marginTop: "20px", cursor: "pointer" }}
            >
                Bắt đầu Game
            </button>
        </div>
    );
}

export default LobbyScreen;