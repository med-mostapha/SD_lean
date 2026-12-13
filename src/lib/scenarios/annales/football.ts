/**
 * CC 2023-2024, exercice 5 (bonus): the football match, with the assumptions of the proposed solution.
 * - The field has 22 cases, 5 m apart (so 105 m between the two goalkeepers).
 * - Team 1 keeps its goal at case 1, team 0 at case 22 (figure of the paper).
 * - case = distance / 5 + 1 for team 1, 22 − distance / 5 for team 0
 *   (paper: "joueur 3, équipe 1, distance 5 → position 2"; case i holds 10/équipe 0/distance 15 and 5/équipe 1/distance 90 → i = 19).
 * - Goalkeepers are not counted among "tous les joueurs de l'autre équipe" (otherwise nobody could ever be offside).
 */

export type Position = "G" | "D" | "M" | "A";
export type Joueur = { numero: number; equipe: 0 | 1; distance: number; position: Position };
export type Match = { joueurs: Joueur[]; ballon: Joueur; passeur: Joueur | null; but0: number; but1: number; temps: number };

export const NB_CASES = 22;
export const ECART = 5;
export const LONGUEUR = (NB_CASES - 1) * ECART; // 105 m

export function caseOf(j: Pick<Joueur, "equipe" | "distance">): number {
  const c = Math.round(j.distance / ECART);
  return j.equipe === 1 ? c + 1 : NB_CASES - c;
}

/** Distance from a player to the opponents' goalkeeper. */
export const distanceAuGardienAdverse = (j: Joueur) => LONGUEUR - j.distance;

/** The 22 lists of the field (case 1 … 22), as in the paper. */
export function terrain(joueurs: Joueur[]): Joueur[][] {
  const t: Joueur[][] = Array.from({ length: NB_CASES }, () => []);
  for (const j of joueurs) t[caseOf(j) - 1].push(j);
  return t;
}

/** SeDeplacer(m, j, k): move a field player by k cases (k may be negative); the goalkeeper never moves. */
export function seDeplacer(m: Match, numero: number, equipe: 0 | 1, k: number): Match {
  return {
    ...m,
    joueurs: m.joueurs.map((j) => {
      if (j.numero !== numero || j.equipe !== equipe || j.position === "G") return j;
      const d = Math.min(LONGUEUR - ECART, Math.max(ECART, j.distance + k * ECART));
      return { ...j, distance: d };
    }),
  };
}

const adversaires = (m: Match, j: Joueur) => m.joueurs.filter((x) => x.equipe !== j.equipe && x.position !== "G");

/** Hors-jeu: the ball came from a team-mate and the holder is closer to (or as close to) the opponents' goalkeeper than every opponent. */
export function horsJeu(m: Match): boolean {
  const b = m.ballon;
  if (!m.passeur || m.passeur.equipe !== b.equipe || m.passeur.numero === b.numero) return false;
  const db = distanceAuGardienAdverse(b);
  // an opponent's distance to his own goalkeeper is his `distance`
  return adversaires(m, b).every((x) => db <= x.distance);
}

/** But: the holder is not offside and is strictly closer to the opponents' goalkeeper than every opponent. */
export function butMarque(m: Match): boolean {
  if (horsJeu(m)) return false;
  const db = distanceAuGardienAdverse(m.ballon);
  return adversaires(m, m.ballon).every((x) => db < x.distance);
}

/** sifflerUnBut(m): if there is a goal, update the score and give the ball to the goalkeeper who conceded it. */
export function sifflerUnBut(m: Match): Match {
  if (!butMarque(m)) return m;
  const marqueur = m.ballon.equipe;
  const gardien = m.joueurs.find((x) => x.equipe !== marqueur && x.position === "G")!;
  return {
    ...m,
    but0: m.but0 + (marqueur === 0 ? 1 : 0),
    but1: m.but1 + (marqueur === 1 ? 1 : 0),
    ballon: gardien,
    passeur: null,
  };
}
