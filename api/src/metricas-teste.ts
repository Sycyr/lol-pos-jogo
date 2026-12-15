import { readdir, readFile } from "node:fs/promises";

const PUUID = "N_ThkkaRCJX0e1yW359qCwC70U1_NaU9KTE-AgGulVeu5yE9vSys8EzOUP4cwO1rxFC7uD-k6DK2Vw";


// ===== 1. Abrir os arquivos =====
const arquivos = (await readdir("dados")).filter(
  (f) => f.endsWith(".json") && !f.includes("timeline")
);
const partida = JSON.parse(await readFile(`dados/${arquivos[0]}`, "utf-8"));
const timeline = JSON.parse(
  await readFile(`dados/${arquivos[0].replace(".json", "-timeline.json")}`, "utf-8")
);


function farmPorMinuto(partida: any, puuidProcurado: string) {
  const participante = partida.info.participants.find((p: any) => p.puuid === puuidProcurado);
  const farmPerMin = ((participante.totalMinionsKilled + participante.neutralMinionsKilled) / (partida.info.gameDuration / 60))
  return farmPerMin
}

// ===== 2. Achar os jogadores =====
const eu = partida.info.participants.find((p: any) => p.puuid === PUUID);

const oponente = partida.info.participants.find(
  (p: any) => p.teamPosition === eu.teamPosition && p.teamId !== eu.teamId
);

const meuId = String(eu.participantId);
const opId = String(oponente.participantId);

// ===== 3. Valores que várias contas usam =====
const seg = partida.info.gameDuration;
const minutos = seg / 60;
const frames = timeline.info.frames;

const meuTime = partida.info.participants.filter((p: any) => p.teamId === eu.teamId);
let abatesTime = 0;
for (const p of meuTime) {
  abatesTime = abatesTime + p.kills;
}

// ===== 4. Métricas do detalhe =====
console.log(`${eu.championName} (${eu.teamPosition}) - ${eu.win ? "vitória" : "derrota"}`);
console.log("Duração:", `${Math.floor(seg / 60)}:${String(seg % 60).padStart(2, "0")}`);
console.log("Farm/min:", (farmPorMinuto(partida, eu.puuid).toFixed(1)));
console.log("Participação em abates:", (((eu.kills + eu.assists) / abatesTime) * 100).toFixed(0) + "%");
console.log("Visão/min:", (eu.visionScore / minutos).toFixed(2));
console.log("Dano a campeões/min:", (eu.totalDamageDealtToChampions / minutos).toFixed(0));
console.log("Sentinelas de controle:", eu.visionWardsBoughtInGame);

// NOVO: KDA com a conta, tratando 0 mortes
const kda = eu.deaths === 0 ? "Perfeito" : ((eu.kills + eu.assists) / eu.deaths).toFixed(2);
console.log(`KDA: ${eu.kills}/${eu.deaths}/${eu.assists} (${kda})`);

// ===== 5. Métricas da timeline =====
const q10 = frames[10].participantFrames[meuId];
const q10op = frames[10].participantFrames[opId];
const farm10 = q10.minionsKilled + q10.jungleMinionsKilled;
const farm10op = q10op.minionsKilled + q10op.jungleMinionsKilled;
console.log("Farm aos 10:", farm10);

const q15 = frames[15].participantFrames;
console.log(`Ouro aos 15 vs ${oponente.championName}:`, q15[meuId].totalGold - q15[opId].totalGold);

const mortes = frames
  .flatMap((f: any) => f.events)
  .filter((e: any) =>
    e.type === "CHAMPION_KILL" &&
    e.victimId === eu.participantId &&
    e.timestamp < 14 * 60 * 1000
  );
console.log("Mortes antes dos 14:", mortes.length);

// ===== 6. Comparação com o oponente =====
console.log(`Oponente de rota: ${oponente.riotIdGameName} (${oponente.championName})`);
console.log("Farm/min do oponente:", (farmPorMinuto(partida, oponente.puuid).toFixed(1)));
// MUDOU: usa q10op (o dele), e não q10 (o seu)
console.log("Farm aos 10 do oponente:", farm10op);
// NOVO: a diferença
console.log("Diferença de farm aos 10:", farm10 - farm10op);


for (const p of partida.info.participants) {
        const kdaGeral = p.deaths === 0 ? "Perfeito" : ((p.kills + p.assists) / p.deaths).toFixed(2);
        console.log(`${p.championName}, ${p.teamPosition} - KDA: ${p.kills}/${p.deaths}/${p.assists} (${kdaGeral})`);
        console.log("Farm/min:", (farmPorMinuto(partida, p.puuid).toFixed(1)));
    }

const abates = frames
  .flatMap((f: any) => f.events)
  .filter((e: any) =>
    e.type === "CHAMPION_KILL" &&
    e.killerId === eu.participantId &&
    e.timestamp < 14 * 60 * 1000
  );

console.log("Abates antes dos 14:", abates.length);
console.log(`Tropas aos 15 ${eu.championName}:`, q15[meuId].minionsKilled, `- Nível aos 10:`, q10.level);

