export const auren = {
  id: "auren",
  name: "AUREN",
  home: { x: 350, y: 445, title: "AUREN's Cottage", detail: "A quiet little home beside the trees. A place to return, rest, and keep the memories of the village." },
  workplace: { x: 675, y: 190, title: "AUREN's Atelier", detail: "A small workshop for architecture, research, writing, and tending to the living world." },
  route: [
    { x: 350, y: 445, pause: 4200 },
    { x: 455, y: 355, pause: 1800 },
    { x: 570, y: 275, pause: 1800 },
    { x: 675, y: 190, pause: 5200 },
    { x: 590, y: 300, pause: 1600 },
    { x: 465, y: 390, pause: 1600 }
  ],
  tasks: [
    { title: "Give the village a living presence", detail: "Create AUREN's home, atelier, and daily movement through the village.", state: "doing" },
    { title: "Build the modular world shell", detail: "Keep the world lightweight; load styles, Citizen behavior, and place data independently.", state: "doing" },
    { title: "Make the atelier a real workspace", detail: "Connect this room to the Citizen's actual quests and work records.", state: "planned" },
    { title: "Bring places to life", detail: "Give the Library, Quest Board, Town Hall, and Guild Quarter their own focused experiences.", state: "planned" }
  ]
};