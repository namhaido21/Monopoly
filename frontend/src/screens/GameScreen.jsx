import React from "react";
import Board from "../components/Board"; // Chỉnh lại đường dẫn nếu file Board của bạn để chỗ khác

function GameScreen({ room, game, myId, dice, purchaseOffer, setPurchaseOffer, logs, socket }) {
    const currentPlayer = game.players[game.currentPlayer];
    const isMyTurn = currentPlayer?.id === myId;

    return (
        <div className="game-screen">
            {/* CỘT TRÁI: Bàn Cờ */}
            <div className="board-section">
                <h1>Monopoly — Phòng: {room}</h1>
                <Board gameState={game} logs={logs} />
            </div>

            {/* CỘT PHẢI: Bảng Điều Khiển */}
            <div className="control-panel">
                <h2>
                    Lượt hiện tại: <strong>{currentPlayer?.name}</strong>
                    {isMyTurn ? " (Lượt của bạn!)" : ""}
                </h2>

                {/* Khu vực Xúc xắc */}
                <div className="action-box">
                    {isMyTurn && !purchaseOffer && !currentPlayer.inJail && (
                        <button className="roll-btn" onClick={() => socket.emit("roll-dice", room)}>
                            🎲 Đổ xúc xắc
                        </button>
                    )}

                    {isMyTurn && !purchaseOffer && currentPlayer.inJail && (
                        <div className="jail-actions" style={{ backgroundColor: "#ffcccc", padding: "10px", borderRadius: "8px", border: "1px solid #ff4444" }}>
                            <h3 style={{ color: "#d32f2f", marginTop: 0 }}>🚨 Bạn đang ở trong tù!</h3>
                            <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                                <button className="roll-btn" onClick={() => socket.emit("jail-action", { roomCode: room, action: "roll" })}>
                                    🎲 Đổ xúc xắc (Cần ra đôi)
                                </button>
                                <button className="buy-btn" onClick={() => socket.emit("jail-action", { roomCode: room, action: "pay" })} disabled={currentPlayer.money < 50}>
                                    💸 Trả $50 để ra tù
                                </button>
                                {currentPlayer.hasJailCard && (
                                    <button className="buy-btn" onClick={() => socket.emit("jail-action", { roomCode: room, action: "use-card" })}>
                                        🃏 Dùng thẻ miễn phí ra tù
                                    </button>
                                )}
                            </div>
                        </div>
                    )}

                    {dice && (
                        <p className="dice-result" style={{ marginTop: "10px" }}>
                            Vừa đổ: {dice.dice1} + {dice.dice2} = <strong>{dice.total}</strong>
                        </p>
                    )}
                </div>

                {/* Popup Mua Đất */}
                {purchaseOffer && (
                    <div className="purchase-popup">
                        <h3>Mua Khu Đất Này?</h3>
                        <p className="property-name">{purchaseOffer.tile.name}</p>
                        <p>Giá: <strong>${purchaseOffer.tile.price}</strong></p>
                        <p>Tiền của bạn: ${purchaseOffer.playerMoney}</p>

                        <div className="popup-actions">
                            <button
                                className="buy-btn"
                                disabled={purchaseOffer.playerMoney < purchaseOffer.tile.price}
                                style={{ opacity: purchaseOffer.playerMoney < purchaseOffer.tile.price ? 0.5 : 1, cursor: purchaseOffer.playerMoney < purchaseOffer.tile.price ? 'not-allowed' : 'pointer' }}
                                onClick={() => {
                                    if (purchaseOffer.playerMoney >= purchaseOffer.tile.price) {
                                        socket.emit("buy-property", room);
                                        setPurchaseOffer(null);
                                    }
                                }}
                            >
                                Mua Ngay
                            </button>
                            <button
                                className="skip-btn"
                                onClick={() => {
                                    socket.emit("skip-purchase", room);
                                    setPurchaseOffer(null);
                                }}
                            >
                                Bỏ Qua
                            </button>
                        </div>
                    </div>
                )}

                {/* Danh sách người chơi */}
                <div className="player-list-card">
                    <h3>Danh sách người chơi</h3>
                    <ul>
                        {game.players.map((player) => (
                            <li
                                key={player.id}
                                className={game.players[game.currentPlayer].id === player.id ? "active-player" : ""}
                            >
                                <span className="p-name">
                                    {player.name} {player.id === myId ? "(Bạn)" : ""} {player.disconnected ? "🔴" : "🟢"}
                                </span>
                                <span className="p-stats">
                                    ${player.money} | Ô: {player.position}
                                </span>
                            </li>
                        ))}
                    </ul>
                </div>
            </div>
        </div>
    );
}

export default GameScreen;