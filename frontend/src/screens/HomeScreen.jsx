import React from "react";

function HomeScreen({ playerName, setPlayerName, joinCode, setJoinCode, socket }) {
    return (
        <div style={{ padding: "20px", textAlign: "center" }}>
            <h1>Monopoly Online</h1>

            <div style={{ marginBottom: "20px" }}>
                <input
                    placeholder="Tên của bạn"
                    value={playerName}
                    onChange={(e) => setPlayerName(e.target.value)}
                    style={{ padding: "8px", marginRight: "10px" }}
                />
                <button
                    disabled={!playerName.trim()}
                    onClick={() => socket.emit("create-room", playerName)}
                    style={{ padding: "8px 16px" }}
                >
                    Tạo Phòng
                </button>
            </div>

            <hr style={{ maxWidth: "300px", margin: "20px auto" }} />

            <div>
                <input
                    placeholder="Mã phòng"
                    value={joinCode}
                    onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
                    style={{ padding: "8px", marginRight: "10px" }}
                />
                <button
                    disabled={!playerName.trim() || !joinCode.trim()}
                    onClick={() => socket.emit("join-room", { roomCode: joinCode, playerName })}
                    style={{ padding: "8px 16px" }}
                >
                    Vào Phòng
                </button>
            </div>
        </div>
    );
}

export default HomeScreen;