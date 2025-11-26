import Database from "../Database.js";

const db = new Database("./database.json");

async function main() {
  await db.load(); 
  const id1 = db.autoId("users");
  await db.push("users", { id: id1, name: "Ahmet" });

  const id2 = db.autoId("users");
  await db.push("users", { id: id2, name: "Ayşe" });

  console.log("Users:", db.get("users"));
  const user1 = db.find("users", u => u.id === 1);
  console.log("Find:", user1);
  await db.update("users", u => {
    if (u.id === 2) u.name = "Ayşe Updated";
    return u;
  });
  console.log("After update:", db.get("users"));

  await db.set("settings", { theme: "dark" });
  console.log("Settings:", db.get("settings"));

  console.log("All:", db.all());
}

main();
