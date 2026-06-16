import React from "react";
import boardData from "../board"
import "../Css/Board.css";

// Hàm tính toán tọa độ (row, col) trên lưới 11x11 cho 40 ô
const getGridPosition = (id) => {
    // Cạnh dưới (Từ Phải sang Trái): GO đến Connecticut Ave
    if (id === 0) return { gridRow: 11, gridColumn: 11 };
    if (id >= 1 && id <= 9) return { gridRow: 11, gridColumn: 11 - id };

    // Cạnh trái (Từ Dưới lên Trên): Jail đến New York Ave
    if (id === 10) return { gridRow: 11, gridColumn: 1 };
    if (id >= 11 && id <= 19) return { gridRow: 11 - (id - 10), gridColumn: 1 };

    // Cạnh trên (Từ Trái sang Phải): Free Parking đến Marvin Gardens
    if (id === 20) return { gridRow: 1, gridColumn: 1 };
    if (id >= 21 && id <= 29) return { gridRow: 1, gridColumn: id - 19 };

    // Cạnh phải (Từ Trên xuống Dưới): Go To Jail đến Boardwalk
    if (id === 30) return { gridRow: 1, gridColumn: 11 };
    if (id >= 31 && id <= 39) return { gridRow: id - 29, gridColumn: 11 };

    return { gridRow: 1, gridColumn: 1 }; // Fallback
};

// Mảng màu tĩnh đại diện cho tối đa 6 người chơi
const PLAYER_COLORS = ["#FF5733", "#3357FF", "#33FF57", "#F033FF", "#FFE033", "#33FFF5"];

const Board = ({ gameState, logs = [] }) => {
    if (!gameState) return <p>Đang chờ trò chơi bắt đầu...</p>;

    const { players } = gameState;

    return (
        <div className="board-container">
            <div className="monopoly-board">
                {/* Render 40 ô trên bàn cờ */}
                {boardData.map((tile) => {
                    const positionStyle = getGridPosition(tile.id);

                    // Lọc ra những người chơi đang đứng ở ô hiện tại
                    const playersHere = players.filter((p) => p.position === tile.id);

                    return (
                        <div key={tile.id} className="tile" style={positionStyle}>
                            {/* Vạch màu hiển thị cho các ô Property (Đất) */}
                            {tile.color && (
                                <div
                                    className="tile-color-bar"
                                    style={{ backgroundColor: tile.color }}
                                />
                            )}

                            <div className="tile-name">{tile.name}</div>
                            {tile.price && <div className="tile-price">${tile.price}</div>}

                            {/* Render Token (chấm tròn đại diện) của người chơi */}
                            <div className="tokens-container">
                                {playersHere.map((p) => {
                                    // Tìm index gốc của người chơi trong mảng để giữ cố định màu sắc
                                    const playerIndex = players.findIndex(player => player.id === p.id);
                                    return (
                                        <div
                                            key={p.id}
                                            className="player-token"
                                            style={{ backgroundColor: PLAYER_COLORS[playerIndex] }}
                                            title={p.name} // Di chuột vào token sẽ hiện tên người chơi
                                        />
                                    );
                                })}
                            </div>
                        </div>
                    );
                })}

                {/* Khu vực giữa bàn cờ: Hiển thị Bảng tin (Logs / Toasts) */}
                <div className="center-space">
                    <h3>Bản tin Cờ Tỷ Phú</h3>
                    <div className="game-logs">
                        {logs.length === 0 && (
                            <p style={{ borderLeftColor: "#999", color: "#666" }}>
                                Chưa có sự kiện nào diễn ra...
                            </p>
                        )}
                        {logs.map((log, index) => (
                            <p key={index}>{log}</p>
                        ))}
                    </div>
                </div>

            </div>
        </div>
    );
};

export default Board;