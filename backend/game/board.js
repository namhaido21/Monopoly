// board.js

const board = [
    { id: 0, name: "GO", type: "go" },

    {
        id: 1,
        name: "Mediterranean Ave",
        type: "property",
        color: "brown",
        price: 60,
        rent: [2, 10, 30, 90, 160, 250],
        owner: null,
    },

    { id: 2, name: "Community Chest", type: "chest" },

    {
        id: 3,
        name: "Baltic Ave",
        type: "property",
        color: "brown",
        price: 60,
        rent: [4, 20, 60, 180, 320, 450],
        owner: null,
    },

    { id: 4, name: "Income Tax", type: "tax", amount: 200 },

    {
        id: 5,
        name: "Reading Railroad",
        type: "railroad",
        price: 200,
        owner: null,
    },

    {
        id: 6,
        name: "Oriental Ave",
        type: "property",
        color: "lightblue",
        price: 100,
        rent: [6, 30, 90, 270, 400, 550],
        owner: null,
    },

    { id: 7, name: "Chance", type: "chance" },

    {
        id: 8,
        name: "Vermont Ave",
        type: "property",
        color: "lightblue",
        price: 100,
        rent: [6, 30, 90, 270, 400, 550],
        owner: null,
    },

    {
        id: 9,
        name: "Connecticut Ave",
        type: "property",
        color: "lightblue",
        price: 120,
        rent: [8, 40, 100, 300, 450, 600],
        owner: null,
    },

    { id: 10, name: "Jail / Just Visiting", type: "jail" },

    {
        id: 11,
        name: "St. Charles Place",
        type: "property",
        color: "pink",
        price: 140,
        rent: [10, 50, 150, 450, 625, 750],
        owner: null,
    },

    {
        id: 12,
        name: "Electric Company",
        type: "utility",
        price: 150,
        owner: null,
    },

    {
        id: 13,
        name: "States Ave",
        type: "property",
        color: "pink",
        price: 140,
        rent: [10, 50, 150, 450, 625, 750],
        owner: null,
    },

    {
        id: 14,
        name: "Virginia Ave",
        type: "property",
        color: "pink",
        price: 160,
        rent: [12, 60, 180, 500, 700, 900],
        owner: null,
    },

    {
        id: 15,
        name: "Pennsylvania Railroad",
        type: "railroad",
        price: 200,
        owner: null,
    },

    {
        id: 16,
        name: "St. James Place",
        type: "property",
        color: "orange",
        price: 180,
        rent: [14, 70, 200, 550, 750, 950],
        owner: null,
    },

    { id: 17, name: "Community Chest", type: "chest" },

    {
        id: 18,
        name: "Tennessee Ave",
        type: "property",
        color: "orange",
        price: 180,
        rent: [14, 70, 200, 550, 750, 950],
        owner: null,
    },

    {
        id: 19,
        name: "New York Ave",
        type: "property",
        color: "orange",
        price: 200,
        rent: [16, 80, 220, 600, 800, 1000],
        owner: null,
    },

    { id: 20, name: "Free Parking", type: "free" },

    {
        id: 21,
        name: "Kentucky Ave",
        type: "property",
        color: "red",
        price: 220,
        rent: [18, 90, 250, 700, 875, 1050],
        owner: null,
    },

    { id: 22, name: "Chance", type: "chance" },

    {
        id: 23,
        name: "Indiana Ave",
        type: "property",
        color: "red",
        price: 220,
        rent: [18, 90, 250, 700, 875, 1050],
        owner: null,
    },

    {
        id: 24,
        name: "Illinois Ave",
        type: "property",
        color: "red",
        price: 240,
        rent: [20, 100, 300, 750, 925, 1100],
        owner: null,
    },

    {
        id: 25,
        name: "B&O Railroad",
        type: "railroad",
        price: 200,
        owner: null,
    },

    {
        id: 26,
        name: "Atlantic Ave",
        type: "property",
        color: "yellow",
        price: 260,
        rent: [22, 110, 330, 800, 975, 1150],
        owner: null,
    },

    {
        id: 27,
        name: "Ventnor Ave",
        type: "property",
        color: "yellow",
        price: 260,
        rent: [22, 110, 330, 800, 975, 1150],
        owner: null,
    },

    {
        id: 28,
        name: "Water Works",
        type: "utility",
        price: 150,
        owner: null,
    },

    {
        id: 29,
        name: "Marvin Gardens",
        type: "property",
        color: "yellow",
        price: 280,
        rent: [24, 120, 360, 850, 1025, 1200],
        owner: null,
    },

    { id: 30, name: "Go To Jail", type: "go-to-jail" },

    {
        id: 31,
        name: "Pacific Ave",
        type: "property",
        color: "green",
        price: 300,
        rent: [26, 130, 390, 900, 1100, 1275],
        owner: null,
    },

    {
        id: 32,
        name: "North Carolina Ave",
        type: "property",
        color: "green",
        price: 300,
        rent: [26, 130, 390, 900, 1100, 1275],
        owner: null,
    },

    { id: 33, name: "Community Chest", type: "chest" },

    {
        id: 34,
        name: "Pennsylvania Ave",
        type: "property",
        color: "green",
        price: 320,
        rent: [28, 150, 450, 1000, 1200, 1400],
        owner: null,
    },

    {
        id: 35,
        name: "Short Line",
        type: "railroad",
        price: 200,
        owner: null,
    },

    { id: 36, name: "Chance", type: "chance" },

    {
        id: 37,
        name: "Park Place",
        type: "property",
        color: "darkblue",
        price: 350,
        rent: [35, 175, 500, 1100, 1300, 1500],
        owner: null,
    },

    { id: 38, name: "Luxury Tax", type: "tax", amount: 100 },

    {
        id: 39,
        name: "Boardwalk",
        type: "property",
        color: "darkblue",
        price: 400,
        rent: [50, 200, 600, 1400, 1700, 2000],
        owner: null,
    },
];

module.exports = board;