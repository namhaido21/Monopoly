const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const cors = require("cors");
const rooms = require("./game/Room");
const { generateRoomCode } = require("./utils");
const board = require("./game/board");
const {
    advanceTurn,
    handleLanding,
    initializeTileStates,
    handleJailTurn,
} = require("./game/gameLogic");
const {
    chanceCards,
    chestCards,
    shuffleDeck,
} = require("./game/card");

const app = express();
app.use(cors());

const server = http.createServer(app);
const io = new Server(server, {
    cors: {
        origin: "http://localhost:5173"
    }
});

// Map lưu timeout timer cho từng socket khi disconnect
const disconnectTimers = new Map();

// Helper: tìm roomCode của một socket
function findRoomBySocketId(socketId) {
    for (const [roomCode, room] of rooms.entries()) {
        const inLobby = room.players.find(p => p.id === socketId);
        const inGame = room.game?.players.find(p => p.id === socketId);
        if (inLobby || inGame) return { roomCode, room };
    }
    return null;
}

// Helper: thực sự xoá player khỏi room sau timeout
function removePlayerFromRoom(socketId) {
    const result = findRoomBySocketId(socketId);
    if (!result) return;

    const { roomCode, room } = result;

    // Xoá khỏi lobby players
    room.players = room.players.filter(p => p.id !== socketId);

    // Nếu phòng trống → xoá luôn
    if (room.players.length === 0) {
        rooms.delete(roomCode);
        console.log(`Room ${roomCode} deleted (empty)`);
        return;
    }

    // Xử lý trong game
    if (room.game) {
        // Sửa lỗi index currentPlayer khi xóa người chơi khỏi mảng
        const removedIndex = room.game.players.findIndex(p => p.id === socketId);
        room.game.players = room.game.players.filter(p => p.id !== socketId);

        // Chỉ còn 1 người → game over
        if (room.game.players.length <= 1) {
            io.to(roomCode).emit("game-over", {
                reason: "not-enough-players",
                winner: room.game.players[0] ?? null
            });
            rooms.delete(roomCode);
            console.log(`Room ${roomCode} ended (not enough players)`);
            return;
        }

        // Cập nhật lại currentPlayer
        if (removedIndex < room.game.currentPlayer) {
            room.game.currentPlayer--; // Lùi lại 1 vì mảng bị ngắn đi
        } else if (removedIndex === room.game.currentPlayer) {
            if (room.game.currentPlayer >= room.game.players.length) {
                room.game.currentPlayer = 0;
            }
        }

        io.to(roomCode).emit("player-removed", socketId);
        io.to(roomCode).emit("game-updated", room.game);
    } else {
        io.to(roomCode).emit("players-updated", room.players);
    }
}

io.on("connection", (socket) => {
    console.log("Player connected:", socket.id);

    // Nếu socket này vừa reconnect → huỷ timer xoá
    const pendingTimer = disconnectTimers.get(socket.id);
    if (pendingTimer) {
        clearTimeout(pendingTimer);
        disconnectTimers.delete(socket.id);
        console.log("Cancelled removal timer for:", socket.id);
    }

    // ─── DISCONNECT ───────────────────────────────────────────
    socket.on("disconnect", () => {
        console.log("Player disconnected:", socket.id);

        const result = findRoomBySocketId(socket.id);
        if (!result) return;

        const { roomCode, room } = result;

        // Đánh dấu player là disconnected
        const lobbyPlayer = room.players.find(p => p.id === socket.id);
        if (lobbyPlayer) lobbyPlayer.disconnected = true;

        if (room.game) {
            const gamePlayer = room.game.players.find(p => p.id === socket.id);
            if (gamePlayer) {
                gamePlayer.disconnected = true;

                // Nếu đang là lượt của người disconnect → skip turn
                const disconnectedIndex = room.game.players.findIndex(p => p.id === socket.id);
                if (room.game.currentPlayer === disconnectedIndex) {
                    advanceTurn(io, roomCode, room.game);
                }
            }
            io.to(roomCode).emit("player-disconnected", socket.id);
            io.to(roomCode).emit("game-updated", room.game);
        } else {
            io.to(roomCode).emit("players-updated", room.players);
        }

        // Bắt đầu đếm ngược 60s, sau đó mới xoá hẳn
        const timer = setTimeout(() => {
            console.log(`Removing player ${socket.id} after timeout`);
            removePlayerFromRoom(socket.id);
            disconnectTimers.delete(socket.id);
        }, 60_000);

        disconnectTimers.set(socket.id, timer);
    });

    // ─── REJOIN ───────────────────────────────────────────────
    socket.on("rejoin-game", ({ roomCode, playerName }) => {
        const room = rooms.get(roomCode);
        if (!room) {
            socket.emit("join-failed", "Room does not exist");
            return;
        }

        // Tìm player theo tên (vì socket.id đã đổi sau reconnect)
        const lobbyPlayer = room.players.find(p => p.name === playerName);
        const gamePlayer = room.game?.players.find(p => p.name === playerName);

        if (!lobbyPlayer && !gamePlayer) {
            socket.emit("join-failed", "Player not found in room");
            return;
        }

        // Cập nhật socket id mới
        if (lobbyPlayer) {
            lobbyPlayer.id = socket.id;
            lobbyPlayer.disconnected = false;
        }
        if (gamePlayer) {
            gamePlayer.id = socket.id;
            gamePlayer.disconnected = false;
        }

        // Huỷ timer xoá nếu còn
        const timer = disconnectTimers.get(lobbyPlayer?.id || gamePlayer?.id);
        if (timer) {
            clearTimeout(timer);
            disconnectTimers.delete(socket.id);
        }

        socket.join(roomCode);
        socket.emit("rejoined", room.game ?? { players: room.players });

        io.to(roomCode).emit("player-reconnected", socket.id);
        if (room.game) io.to(roomCode).emit("game-updated", room.game);

        console.log(`${playerName} rejoined room ${roomCode}`);
    });

    // ─── CREATE ROOM ──────────────────────────────────────────
    socket.on("create-room", (playerName) => {
        if (!playerName?.trim()) {
            socket.emit("join-failed", "Invalid player name");
            return;
        }

        const roomCode = generateRoomCode();
        rooms.set(roomCode, {
            players: [{ id: socket.id, name: playerName.trim(), disconnected: false }],
            game: null
        });

        socket.join(roomCode);
        socket.emit("room-created", roomCode);
        console.log("Created room:", roomCode);
    });

    // ─── JOIN ROOM ────────────────────────────────────────────
    socket.on("join-room", ({ roomCode, playerName }) => {
        if (!playerName?.trim()) {
            socket.emit("join-failed", "Invalid player name");
            return;
        }

        const room = rooms.get(roomCode);
        if (!room) {
            socket.emit("join-failed", "Room does not exist");
            return;
        }
        if (room.game) {
            socket.emit("join-failed", "Game already started");
            return;
        }
        if (room.players.length >= 4) {
            socket.emit("join-failed", "Room is full");
            return;
        }

        room.players.push({ id: socket.id, name: playerName.trim(), disconnected: false });
        socket.join(roomCode);
        socket.emit("room-joined", roomCode);
        io.to(roomCode).emit("players-updated", room.players);

        console.log(`${socket.id} joined ${roomCode}`);
    });

    // ─── START GAME ───────────────────────────────────────────
    socket.on("start-game", (roomCode) => {
        const room = rooms.get(roomCode);
        if (!room) return;
        if (room.game) return; // Không start lại nếu đã start
        if (room.players.length < 2) {
            socket.emit("start-failed", "Need at least 2 players");
            return;
        }

        room.game = {
            started: true,
            currentPlayer: 0,
            board: JSON.parse(JSON.stringify(board)),
            players: room.players.map(player => ({
                id: player.id,
                name: player.name,
                money: 1500,
                position: 0,
                disconnected: false,
                inJail: false,
                jailTurns: 0,
                hasJailCard: false,
                consecutiveDoubles: 0,
            })),
            tileStates: initializeTileStates(),
            chanceDeck: shuffleDeck(chanceCards),
            chestDeck: shuffleDeck(chestCards),
        };

        io.to(roomCode).emit("game-started", room.game);
        console.log("Game started:", roomCode);
    });

    // ─── ROLL DICE ────────────────────────────────────────────
    socket.on("roll-dice", (roomCode) => {
        const room = rooms.get(roomCode);
        if (!room?.game) return;

        const game = room.game;
        const currentPlayer = game.players[game.currentPlayer];

        if (currentPlayer.id !== socket.id) return;
        if (currentPlayer.disconnected) return;

        const dice1 = Math.floor(Math.random() * 6) + 1;
        const dice2 = Math.floor(Math.random() * 6) + 1;
        const total = dice1 + dice2;
        const isDouble = dice1 === dice2;
        currentPlayer.rolledDouble = isDouble; // Lưu trạng thái đổ đôi
        const prevPosition = currentPlayer.position;

        currentPlayer.position = (prevPosition + total) % 40;

        // Pass GO
        const passedGo = currentPlayer.position < prevPosition;
        const landedOnGo = currentPlayer.position === 0;
        if (passedGo) {
            currentPlayer.money += 200;
            io.to(roomCode).emit("passed-go", { playerId: socket.id });
        }

        io.to(roomCode).emit("dice-rolled", { dice1, dice2, total, playerId: socket.id });


        // ───── DOUBLE LOGIC ─────
        if (!currentPlayer.inJail) {
            currentPlayer.consecutiveDoubles = isDouble ? (currentPlayer.consecutiveDoubles ?? 0) + 1 : 0;
            if (currentPlayer.consecutiveDoubles >= 3) {
                currentPlayer.position = 10;
                currentPlayer.inJail = true;
                currentPlayer.consecutiveDoubles = 0;

                io.to(roomCode).emit("sent-to-jail", {
                    playerId: socket.id,
                    reason: "3-doubles"
                });

                advanceTurn(io, roomCode, game);
                io.to(roomCode).emit("game-updated", game);
                return;
            }
        }

        // ───── LANDING ─────

        const tile = board[currentPlayer.position];
        const needsInput = handleLanding(
            io,
            roomCode,
            game,
            currentPlayer,
            tile,
            total
        );
        if (!needsInput) {

            if (isDouble && !currentPlayer.inJail) {
                io.to(roomCode).emit("rolled-double", { playerId: socket.id });
                io.to(roomCode).emit("game-updated", game);
                return;
            }
            currentPlayer.rolledDouble = false;
            advanceTurn(io, roomCode, game);
        }

        io.to(roomCode).emit("game-updated", game);
        console.log(`${currentPlayer.name} rolled ${dice1}+${dice2}=${total}`);
    });

    socket.on("buy-property", (roomCode) => {
        const room = rooms.get(roomCode);
        if (!room?.game) return;

        const game = room.game;
        const player = game.players[game.currentPlayer];
        if (player.id != socket.id) return;

        const tile = board[player.position];
        const state = game.tileStates[tile.id];

        if (!state || state.owner) return;

        if (player.money < tile.price) {
            io.to(socket.id).emit("not-enough-money");
            return;
        }

        player.money -= tile.price;
        state.owner = socket.id;

        io.to(roomCode).emit("property-bought", {
            playerId: socket.id,
            tileId: tile.id,
        });

        if (player.rolledDouble) {
            io.to(roomCode).emit("game-updated", game);
        } else {
            advanceTurn(io, roomCode, game);
        }
    })

    socket.on("skip-purchase", (roomCode) => {
        const room = rooms.get(roomCode);
        if (!room?.game) return;

        const game = room.game;
        const player = game.players[game.currentPlayer];

        if (player.id !== socket.id) return;

        if (player.rolledDouble) {
            io.to(roomCode).emit("game-updated", game);
        } else {
            advanceTurn(io, roomCode, game);
        }
    });

    socket.on("jail-action", ({ roomCode, action }) => {
        const room = rooms.get(roomCode);
        if (!room?.game) return;

        const game = room.game;
        const player = game.players[game.currentPlayer];

        if (player.id !== socket.id) return;
        if (!player.inJail) return;

        let dice1 = 0, dice2 = 0, total = 0;

        if (action == "roll") {
            dice1 = Math.floor(Math.random() * 6) + 1;
            dice2 = Math.floor(Math.random() * 6) + 1;
            total = dice1 + dice2;

            // Gửi sự kiện đổ xúc xắc để UI cập nhật
            io.to(roomCode).emit("dice-rolled", { dice1, dice2, total, playerId: socket.id });
        }

        const canMove = handleJailTurn(
            io,
            roomCode,
            game,
            player,
            action,
            total,
            dice1,
            dice2
        );

        if (!canMove) {
            advanceTurn(io, roomCode, game);
            io.to(roomCode).emit("game-updated", game);
            return;

        }
        if (action === "pay" || action === "use-card") {
            io.to(roomCode).emit("game-updated", game);
            return;
        }

        const prev = player.position;
        player.position = (prev + total) % 40;

        if (player.position < prev) {
            player.money += 200;
            io.to(roomCode).emit("passed-go", { playerId: socket.id });
        }

        const tile = board[player.position];
        const needsInput = handleLanding(io, roomCode, game, player, tile, total);

        if (!needsInput) {
            advanceTurn(io, roomCode, game);
        }

        io.to(roomCode).emit("game-updated", game);
    })
});

server.listen(3001, () => {
    console.log("Backend running on port 3001");
});