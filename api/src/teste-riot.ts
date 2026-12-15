import { writeFile, mkdir } from "node:fs/promises";

const key = process.env.RIOT_API_KEY;
if (!key) throw new Error("RIOT_API_KEY não encontrada no .env");

const base = "https://americas.api.riotgames.com";
const headers = { "X-Riot-Token": key };

// Função auxiliar: faz a chamada e avisa se a Riot devolver erro
async function riot(path: string) {
  const res = await fetch(base + path, { headers });
  if (!res.ok) {
    throw new Error(`Riot respondeu ${res.status}: ${await res.text()}`);
  }
  return res.json();
}

const gameName = "Koan Zen";
const tagLine = "0212";

// 1. Riot ID -> puuid
const conta = await riot(
  `/riot/account/v1/accounts/by-riot-id/${encodeURIComponent(gameName)}/${encodeURIComponent(tagLine)}`
);
console.log("puuid:", conta.puuid);

// 2. puuid -> últimas 5 ranqueadas solo/duo (fila 420)
const ids = await riot(
  `/lol/match/v5/matches/by-puuid/${conta.puuid}/ids?queue=420&count=5`
);
console.log("partidas:", ids);


const partida = await riot(`/lol/match/v5/matches/${ids[0]}`);
const timeline = await riot(`/lol/match/v5/matches/${ids[0]}/timeline`);

await mkdir("dados", { recursive: true });
await writeFile(`dados/${ids[0]}.json`, JSON.stringify(partida, null, 2));
await writeFile(`dados/${ids[0]}-timeline.json`, JSON.stringify(timeline, null, 2));
console.log("partida salva em dados/");