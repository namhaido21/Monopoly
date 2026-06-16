const chanceCards = [
    {
        text: "Advance to GO. Collect $200.",
        action: "move",
        target: 0,
    },
    {
        text: "Go to Jail. Go directly to Jail.",
        action: "go_to_jail",
    },
    {
        text: "Bank pays you dividend of $50.",
        action: "receive",
        amount: 50,
    },
    {
        text: "Pay poor tax of $15.",
        action: "pay",
        amount: 15,
    },
    {
        text: "Advance to Illinois Avenue.",
        action: "move",
        target: 24,
    },
    {
        text: "Advance to St. Charles Place.",
        action: "move",
        target: 11,
    },
    {
        text: "Take a trip to Reading Railroad.",
        action: "move",
        target: 5,
    },
    {
        text: "Go back 3 spaces.",
        action: "move_relative",
        steps: -3,
    },
    {
        text: "Get Out of Jail Free.",
        action: "jail_free",
    },
    {
        text: "Your building loan matures. Collect $150.",
        action: "receive",
        amount: 150,
    },
];

const chestCards = [
    {
        text: "Advance to GO. Collect $200.",
        action: "move",
        target: 0,
    },
    {
        text: "Bank error in your favor. Collect $200.",
        action: "receive",
        amount: 200,
    },
    {
        text: "Doctor's fees. Pay $50.",
        action: "pay",
        amount: 50,
    },
    {
        text: "From sale of stock you get $50.",
        action: "receive",
        amount: 50,
    },
    {
        text: "Go to Jail. Go directly to Jail.",
        action: "go_to_jail",
    },
    {
        text: "Holiday fund matures. Receive $100.",
        action: "receive",
        amount: 100,
    },
    {
        text: "Income tax refund. Collect $20.",
        action: "receive",
        amount: 20,
    },
    {
        text: "Life insurance matures. Collect $100.",
        action: "receive",
        amount: 100,
    },
    {
        text: "Pay hospital fees of $100.",
        action: "pay",
        amount: 100,
    },
    {
        text: "Pay school fees of $50.",
        action: "pay",
        amount: 50,
    },
    {
        text: "Receive $25 consultancy fee.",
        action: "receive",
        amount: 25,
    },
    {
        text: "Get Out of Jail Free.",
        action: "jail_free",
    },
];

function shuffleDeck(cards) {
    const deck = [...cards];

    for (let i = deck.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));

        [deck[i], deck[j]] = [deck[j], deck[i]];
    }

    return deck;
}

module.exports = {
    chanceCards,
    chestCards,
    shuffleDeck,
};