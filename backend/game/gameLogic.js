const board = require("./board");
const {
    chanceCards,
    chestCards,
    shuffleDeck,
} = require("./card");

function advanceTurn(io, roomCode, game) {
    let next = (game.currentPlayer + 1) % game.players.length;
    let safety = 0;

    while (game.players[next].disconnected && safety < game.players.length) {
        next = (next + 1) % game.players.length;
        safety++;
    }

    game.currentPlayer = next;
    io.to(roomCode).emit("game-updated", game);
}

function handleLanding(io, roomCode, game, player, tile, diceTotal) {
    switch (tile.type) {
        // ───── Property / Railroad / Utility ─────
        case "property":
        case "railroad":
        case "utility": {
            const state = game.tileStates?.[tile.id];
            if (!state?.owner) {
                io.to(player.id).emit("offer-purchase", {
                    tile,
                    playerMoney: player.money,
                });
                return true;
            }
            if (state.owner === player.id) {
                return false;
            }

            const rent = calculateRent(tile, state, game, diceTotal);

            player.money -= rent;

            const owner = game.players.find(p => p.id === state.owner);

            if (owner) {
                owner.money += rent;
            }

            io.to(roomCode).emit("rent-paid", {
                fromId: player.id,
                toId: state.owner,
                amount: rent,
                tileName: tile.name,
            });
            return false;
        }

        case "tax": {
            player.money -= tile.amount;
            io.to(roomCode).emit("tax-paid", {
                playerId: player.id,
                amount: tile.amount,
                tileName: tile.name,
            });
            return false;
        }
        // ───── Go To Jail ─────
        case "go-to-jail": {
            player.position = 10;
            player.inJail = true;

            io.to(roomCode).emit("sent-to-jail", {
                playerId: player.id,
            });

            return false;
        }
        // ───── Chance / Chest ─────
        case "chance":
        case "chest": {
            const card = drawCard(game, tile.type);

            applyCardEffect(
                io,
                roomCode,
                game,
                player,
                card
            );

            return false;
        }

        // ───── GO / Jail / Free Parking ─────
        case "go":
        case "jail":
        case "free":
        default:
            return false;
    }
}
function calculateRent(tile, state, game, diceTotal) {
    if (state.mortgaged) return 0;

    if (tile.type === "railroad") {
        const ownerRailroads = Object.entries(game.tileStates)
            .filter(([tileId, tileState]) =>
                tileState.owner === state.owner &&
                board[Number(tileId)].type === "railroad"
            )
            .length;

        const railroadRent = [0, 25, 50, 100, 200];

        return railroadRent[ownerRailroads];
    }

    if (tile.type === "utility") {
        const count = Object.entries(game.tileStates)
            .filter(([tileId, s]) => s.owner === state.owner && board[Number(tileId)].type === "utility")
            .length;

        if (count === 1) return diceTotal * 4;
        if (count === 2) return diceTotal * 10;

        return 0;
    }

    // property thường → dựa vào số nhà
    return tile.rent?.[state.houses ?? 0] ?? 0;
}


function handleJailTurn(io, roomCode, game, player, action, diceTotal, dice1, dice2) {
    if (action === "pay") {
        if (player.money < 50) {
            io.to(player.id).emit("not-enough-money");
            return false;
        }
        player.money -= 50;
        player.inJail = false;
        player.jailTurns = 0;
        player.consecutiveDoubles = 0;

        io.to(roomCode).emit("left-jail", {
            playerId: player.id,
            method: "paid"
        });
        return true;
    }
    if (action === "use-card") {
        if (!player.hasJailCard) {
            io.to(player.id).emit("no-jail-card");
            return false;
        }

        player.hasJailCard = false;
        player.inJail = false;
        player.jailTurns = 0;
        player.consecutiveDoubles = 0;

        io.to(roomCode).emit("left-jail", {
            playerId: player.id,
            method: "card"
        });
        return true;
    }
    if (action === "roll") {
        const isDouble = dice1 === dice2;
        if (isDouble) {
            player.inJail = false;
            player.jailTurns = 0;
            player.consecutiveDoubles = 0;


            io.to(roomCode).emit("left-jail", {
                playerId: player.id,
                method: "double"
            });

            return true;
        }

        player.jailTurns++;

        if (player.jailTurns >= 3) {
            player.money -= 50;
            player.inJail = false;
            player.jailTurns = 0;
            player.consecutiveDoubles = 0;

            io.to(roomCode).emit("left-jail", {
                playerId: player.id,
                method: "forced"
            });
            return true;
        }

        io.to(roomCode).emit("still-in-jail", {
            playerId: player.id,
            turnLeft: 3 - player.jailTurns,
        });

        return false;
    }
}


function initializeTileStates() {
    const tileStates = {};

    board.forEach(tile => {
        if (
            tile.type === "property" ||
            tile.type === "railroad" ||
            tile.type === "utility"
        ) {
            tileStates[tile.id] = {
                owner: null,
                houses: 0,
                mortgaged: false,
            };
        }
    });

    return tileStates;
}


function drawCard(game, type) {
    let deck;

    if (type === "chance") {
        deck = game.chanceDeck;
    } else {
        deck = game.chestDeck;
    }
    if (!deck || deck.length === 0) {
        deck = shuffleDeck(
            type === "chance" ? chanceCards : chestCards
        );
        if (type === "chance") {
            game.chanceDeck = deck;
        } else {
            game.chestDeck = deck;
        }

    }
    return deck.shift();
}


function applyCardEffect(io, roomCode, game, player, card) {
    io.to(roomCode).emit("drawn-card", card);
    switch (card.action) {
        case "receive":
            player.money += card.amount;
            io.to(roomCode).emit("money-received", {
                playerId: player.id,
                amount: card.amount,
            });
            break;

        case "pay":
            player.money -= card.amount;
            io.to(roomCode).emit("money-paid", {
                playerId: player.id,
                amount: card.amount,
            });
            break;

        case "move": {
            const prevPosition = player.position;
            player.position = card.target;

            if (player.position < prevPosition || (card.target === 0 && prevPosition !== 0)) {
                player.money += 200;

                io.to(roomCode).emit("passed-go", {
                    playerId: player.id,
                });
            }

            const tile = board[player.position];
            handleLanding(io, roomCode, game, player, tile, null);
            break;
        }

        case "move_relative": {
            player.position = (player.position + card.steps + 40) % 40;
            const tile = board[player.position];
            handleLanding(io, roomCode, game, player, tile);
            break;
        }

        case "go_to_jail":
            player.position = 10;
            player.inJail = true;
            player.jailTurns = 0;

            io.to(roomCode).emit("sent-to-jail", {
                playerId: player.id,
            });
            break;



        case "jail_free":
            player.hasJailCard = true;
            io.to(roomCode).emit("received-jail-card", {
                playerId: player.id,
            });

            break;
    }
}
module.exports = {
    advanceTurn,
    handleLanding,
    calculateRent,
    initializeTileStates,
    handleJailTurn,
    drawCard,
    applyCardEffect,
};
