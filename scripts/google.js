// Verify a GIS signature using only Google's rotating RSA public keys.
import rsa from "node-forge/lib/rsa";
import util from "node-forge/lib/util";
import jsbn from "node-forge/lib/jsbn";
import sha256 from "node-forge/lib/sha256";
const decode = s =>
  util.decode64(
    s
      .replace(/-/g, "+")
      .replace(/_/g, "/")
      .padEnd(Math.ceil(s.length / 4) * 4, "=")
  );
export function identity(token, audience, nonce, keys, now) {
  const pieces = token.split(".");
  if (
    !audience ||
    !nonce ||
    pieces.length !== 3 ||
    !pieces.every(x => /^[\w-]+$/.test(x))
  )
    throw Error();
  const [head, body, sig] = pieces;
  const h = JSON.parse(decode(head));
  const k = keys.find(
    x => x.kid === h.kid && x.kty === "RSA" && x.alg === "RS256"
  );
  if (h.alg !== "RS256" || !k) throw Error();
  const integer = s => new jsbn.BigInteger(util.bytesToHex(decode(s)), 16);
  const hash = sha256
    .create()
    .update(head + "." + body)
    .digest()
    .getBytes();
  if (!rsa.setPublicKey(integer(k.n), integer(k.e)).verify(hash, decode(sig)))
    throw Error();
  const id = JSON.parse(util.decodeUtf8(decode(body)));
  if (
    !["https://accounts.google.com", "accounts.google.com"].includes(id.iss) ||
    id.aud !== audience ||
    (id.azp && id.azp !== audience) ||
    !Number.isInteger(id.exp) ||
    id.exp <= now ||
    !Number.isInteger(id.iat) ||
    id.iat > now + 60 ||
    id.iat < now - 600 ||
    id.nonce !== nonce ||
    id.email_verified !== true ||
    !id.sub ||
    !/@gmail\.com$/.test(id.email)
  )
    throw Error();
  return id.email.toLowerCase();
}
