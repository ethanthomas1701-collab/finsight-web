import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { NextRequest } from "next/server";
import { afterAll, beforeAll, beforeEach, expect, test } from "vitest";
import { rafraichirSession } from "./session";

// Faux service de connexion : il renouvelle toujours la session.
let appels = 0;
const serveur = createServer((_, reponse) => {
  appels++;
  reponse.writeHead(200, { "content-type": "application/json" });
  reponse.end(JSON.stringify({
    access_token: "nouveau", refresh_token: "nouveau-r", token_type: "bearer",
    expires_in: 3600, user: { id: "a" },
  }));
});
let url = "";
beforeAll(async () => {
  await new Promise<void>((r) => serveur.listen(0, "127.0.0.1", () => r()));
  url = `http://127.0.0.1:${(serveur.address() as AddressInfo).port}`;
});
afterAll(() => serveur.close());
beforeEach(() => { appels = 0; });

function demande(expireDans?: number) {
  const session = {
    access_token: "ancien", refresh_token: "ancien-r", token_type: "bearer",
    expires_in: 3600, expires_at: Math.floor(Date.now() / 1000) + (expireDans ?? 0), user: { id: "a" },
  };
  const headers: Record<string, string> =
    expireDans === undefined ? {} : { cookie: `sb-127-auth-token=${encodeURIComponent(JSON.stringify(session))}` };
  return new NextRequest("http://site.test/compte", { headers });
}

test("session expirée : renouvelée pour le navigateur et pour la page", async () => {
  const requete = demande(-60);
  const reponse = await rafraichirSession(requete, url, "cle");
  expect(appels).toBe(1);
  expect(reponse.cookies.get("sb-127-auth-token")?.value).toBeTruthy();
  expect(requete.cookies.get("sb-127-auth-token")?.value).toBe(reponse.cookies.get("sb-127-auth-token")?.value);
  expect(reponse.headers.get("cache-control")).toContain("no-store");
});

test.each([["session encore valide", 3600], ["visiteur sans session", undefined]])(
  "%s : aucun appel, aucun cookie", async (_nom, expireDans) => {
    const reponse = await rafraichirSession(demande(expireDans), url, "cle");
    expect(appels).toBe(0);
    expect(reponse.cookies.getAll()).toEqual([]);
  },
);

// Une action (envoi de formulaire) écrit ses cookies elle-même : renouveler ici annulerait la déconnexion.
test("envoi de formulaire : pas de renouvellement", async () => {
  const requete = new NextRequest("http://site.test/compte", { method: "POST", headers: demande(-60).headers });
  const reponse = await rafraichirSession(requete, url, "cle");
  expect(appels).toBe(0);
  expect(reponse.cookies.getAll()).toEqual([]);
});

test("le cookie de session est invisible aux scripts de la page", async () => {
  const reponse = await rafraichirSession(demande(-60), url, "cle");
  const cookie = reponse.cookies.get("sb-127-auth-token");
  expect(cookie?.httpOnly).toBe(true);
  expect(cookie?.sameSite).toBe("lax");
});
