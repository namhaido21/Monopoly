import { useEffect, useState } from "react";
import { socket } from "./socket";
import HomeScreen from "./screens/HomeScreen";
import LobbyScreen from "./screens/LobbyScreen";
import GameScreen from "./screens/GameScreen";
import "./Css/App.css"; // Đảm bảo bạn đã dán CSS layout 2 cột vào đây

function App() {
  const [screen, setScreen] = useState("home");
  const [room, setRoom] = useState("");
  const [joinCode, setJoinCode] = useState("");
  const [players, setPlayers] = useState([]);
  const [game, setGame] = useState(null);
  const [playerName, setPlayerName] = useState("");
  const [dice, setDice] = useState(null);
  const [myId, setMyId] = useState("");
  const [purchaseOffer, setPurchaseOffer] = useState(null);
  const [logs, setLogs] = useState([]);

  // Hàm thêm log vào bảng thông báo
  const addLog = (message) => {
    setLogs((prevLogs) => [message, ...prevLogs].slice(0, 15));
  };

  useEffect(() => {
    const onConnect = () => setMyId(socket.id);
    const onRoomCreated = (code) => { setRoom(code); setScreen("lobby"); };
    const onRoomJoined = (code) => { setRoom(code); setScreen("lobby"); };
    const onPlayersUpdated = (updatedPlayers) => setPlayers(updatedPlayers);
    const onJoinFailed = (message) => alert(message);
    const onGameStarted = (gameState) => { setGame(gameState); setScreen("game"); addLog("Trò chơi bắt đầu!"); };

    const onDiceRolled = (result) => {
      setDice(result);
      // Tìm tên người đổ xúc xắc (tùy chọn, cần server gửi kèm playerId)
      addLog(`🎲 Đổ được ${result.dice1} + ${result.dice2} = ${result.total}`);
    };

    const onGameUpdated = (gameState) => setGame(gameState);
    const onPlayerDisconnected = (socketId) => addLog(`🔴 Một người chơi đã thoát.`);
    const onOfferPurchase = (offer) => setPurchaseOffer(offer);
    const onNotEnoughMoney = () => alert("Bạn không đủ tiền!");

    socket.on("connect", onConnect);
    socket.on("room-created", onRoomCreated);
    socket.on("room-joined", onRoomJoined);
    socket.on("players-updated", onPlayersUpdated);
    socket.on("join-failed", onJoinFailed);
    socket.on("game-started", onGameStarted);
    socket.on("dice-rolled", onDiceRolled);
    socket.on("game-updated", onGameUpdated);
    socket.on("player-disconnected", onPlayerDisconnected);
    socket.on("offer-purchase", onOfferPurchase);
    socket.on("not-enough-money", onNotEnoughMoney);

    if (socket.connected) setMyId(socket.id);

    return () => {
      socket.off("connect", onConnect);
      socket.off("room-created", onRoomCreated);
      socket.off("room-joined", onRoomJoined);
      socket.off("players-updated", onPlayersUpdated);
      socket.off("join-failed", onJoinFailed);
      socket.off("game-started", onGameStarted);
      socket.off("dice-rolled", onDiceRolled);
      socket.off("game-updated", onGameUpdated);
      socket.off("player-disconnected", onPlayerDisconnected);
      socket.off("offer-purchase", onOfferPurchase);
      socket.off("not-enough-money", onNotEnoughMoney);
    };
  }, []);

  return (
    <div>
      {screen === "home" && (
        <HomeScreen
          playerName={playerName}
          setPlayerName={setPlayerName}
          joinCode={joinCode}
          setJoinCode={setJoinCode}
          socket={socket}
        />
      )}

      {screen === "lobby" && (
        <LobbyScreen
          room={room}
          players={players}
          myId={myId}
          socket={socket}
        />
      )}

      {screen === "game" && game && (
        <GameScreen
          room={room}
          game={game}
          myId={myId}
          dice={dice}
          purchaseOffer={purchaseOffer}
          setPurchaseOffer={setPurchaseOffer}
          logs={logs}
          socket={socket}
        />
      )}
    </div>
  );
}

export default App;