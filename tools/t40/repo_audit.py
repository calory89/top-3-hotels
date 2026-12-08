#!/usr/bin/env python3
"""T40.12, T40.21, T40.22, T40.27, T40.46, T40.47, T40.48 (adelantados en T39, 8-dic-2026): repository audit in one report.
- secrets: known key formats in tracked files (prints only file, line and the kind of secret, never the value)
- unused dependencies: packages in package.json that no file in src/ imports (and that are not tooling)
- licences of the installed dependencies (node_modules/*/package.json), flags anything not permissive
- weight: repository, .git, docs/tandas by folder, the biggest tracked files, images in public/ over 150 KB
- .gitignore: build output and local folders that should never be committed
Usage: python3 tools/t40/repo_audit.py [out.md]"""
import json, os, re, subprocess, sys, collections
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
os.chdir(ROOT)
out = ["# Auditoría del repositorio (T40, adelantada en T39)", "", "Generado por `tools/t40/repo_audit.py`. Nunca imprime valores de secretos.", ""]
files = subprocess.run(["git", "ls-files", "-z"], capture_output=True).stdout.decode().split("\0")
files = [f for f in files if f]

# secrets
PAT = {
    "AWS access key": r"AKIA[0-9A-Z]{16}", "GitHub token": r"gh[pousr]_[A-Za-z0-9]{36,}", "Slack token": r"xox[abpr]-[A-Za-z0-9-]{10,}",
    "Google API key": r"AIza[0-9A-Za-z_\-]{35}", "Stripe live key": r"sk_live_[0-9a-zA-Z]{20,}", "Private key block": r"-----BEGIN (RSA |EC |OPENSSH )?PRIVATE KEY-----",
    "JWT service_role": r"eyJ[A-Za-z0-9_-]{10,}\.eyJ[A-Za-z0-9_-]*c2VydmljZV9yb2xl[A-Za-z0-9_-]*\.", "Cloudflare API token var": r"CF_API_TOKEN\s*=\s*['\"][A-Za-z0-9_-]{30,}",
    "Generic secret assignment": r"(?i)(secret|password|passwd|api_key|apikey)\s*[:=]\s*['\"][A-Za-z0-9_\-/+]{24,}['\"]",
}
hits = []
for f in files:
    if f.endswith((".png", ".jpg", ".jpeg", ".webp", ".gif", ".ico", ".pdf", ".woff2", ".woff", ".zip", ".gz", ".bin")) or os.path.getsize(f) > 8_000_000:
        continue
    try:
        txt = open(f, encoding="utf-8", errors="ignore").read()
    except Exception:
        continue
    for kind, p in PAT.items():
        for m in re.finditer(p, txt):
            hits.append((f, txt.count("\n", 0, m.start()) + 1, kind))
out += ["## Secretos", ""]
out += [f"- {f}:{ln} posible {k}" for f, ln, k in hits[:60]] or ["- 0 coincidencias en " + str(len(files)) + " archivos versionados."]
out += ["", "La clave pública de IndexNow y la clave anónima de Supabase (rol anon) son públicas por diseño y no cuentan como secreto.", ""]

# unused deps
pkg = json.load(open("package.json"))
src_txt = ""
for dp, _, fs in os.walk("src"):
    for n in fs:
        if n.endswith((".ts", ".tsx", ".js", ".mjs", ".css")):
            src_txt += open(os.path.join(dp, n), encoding="utf-8", errors="ignore").read()
cfg_txt = "".join(open(f, encoding="utf-8", errors="ignore").read() for f in ["vite.config.ts", "eslint.config.js", "components.json"] if os.path.exists(f))
TOOLING = {"react-dom", "@tailwindcss/vite", "@tanstack/router-plugin", "vite-tsconfig-paths"}  # loaded by @lovable.dev/vite-tanstack-config or React itself
unused = [d for d in pkg.get("dependencies", {}) if d not in TOOLING and f'"{d}' not in src_txt and f"'{d}" not in src_txt and d not in cfg_txt]
out += ["## Dependencias sin uso en src/", "", f"{len(unused)} de {len(pkg.get('dependencies', {}))} dependencias de producción no aparecen en ningún import de src/ ni en la configuración:", ""]
out += [f"- `{d}`" for d in unused] + ["", "No las quito: vienen de la plantilla de Lovable (componentes shadcn que el editor puede usar) y el build las descarta (tree-shaking), así que no pesan en el Worker. Quitarlas es decisión del proyecto en Lovable.", ""]

# licences
lic = collections.Counter(); odd = []
nm = "node_modules"
if os.path.isdir(nm):
    for d in sorted(set(list(pkg.get("dependencies", {})) + list(pkg.get("devDependencies", {})))):
        p = os.path.join(nm, d, "package.json")
        if os.path.exists(p):
            l = json.load(open(p)).get("license") or "?"
            l = l if isinstance(l, str) else str(l.get("type", "?"))
            lic[l] += 1
            if not re.match(r"^(MIT|ISC|Apache-2\.0|BSD-[23]-Clause|0BSD|MPL-2\.0|BlueOak-1\.0\.0|Unlicense|\(MIT OR Apache-2\.0\)|MIT OR Apache-2\.0)$", l):
                odd.append(f"{d} ({l})")
out += ["## Licencias de las dependencias directas", "", ", ".join(f"{k}: {v}" for k, v in lic.most_common()) or "node_modules no instalado.", ""]
out += ([f"- revisar: {x}" for x in odd] or ["- Todas permisivas (MIT, ISC, Apache-2.0, BSD, MPL-2.0)."]) + [""]

# weight
def du(p):
    t = 0
    for dp, _, fs in os.walk(p):
        for n in fs:
            try: t += os.path.getsize(os.path.join(dp, n))
            except OSError: pass
    return t
mb = lambda b: f"{b / 1048576:.1f} MB"
out += ["## Peso", "", f"- Árbol de trabajo (sin .git ni node_modules): {mb(sum(os.path.getsize(f) for f in files if os.path.exists(f)))} en {len(files)} archivos versionados", f"- .git (clon de profundidad 50): {mb(du('.git'))}"]
big = sorted(((os.path.getsize(f), f) for f in files if os.path.exists(f)), reverse=True)[:12]
out += ["", "Archivos versionados más grandes:", ""] + [f"- {mb(s)} {f}" for s, f in big]
tand = sorted(((du(os.path.join("docs/tandas", d)), d) for d in os.listdir("docs/tandas") if os.path.isdir(os.path.join("docs/tandas", d))), reverse=True)
caps = sum(s for s, d in tand if "captur" in d or d.endswith("-ref"))
out += ["", f"docs/tandas: {mb(du('docs/tandas'))}, de ellos capturas {mb(caps)}. Carpetas más pesadas:", ""] + [f"- {mb(s)} docs/tandas/{d}" for s, d in tand[:10]]
imgs = sorted(((os.path.getsize(f), f) for f in files if f.startswith("public/") and f.lower().endswith((".png", ".jpg", ".jpeg", ".webp")) and os.path.getsize(f) > 153_600), reverse=True)
out += ["", f"Imágenes de public/ de más de 150 KB: {len(imgs)}", ""] + [f"- {s // 1024} KB {f}" for s, f in imgs]
out += [""]

# gitignore
gi = open(".gitignore").read() if os.path.exists(".gitignore") else ""
need = ["node_modules", "dist", ".wrangler", ".output", ".env", ".DS_Store", "*.log"]
miss = [n for n in need if n not in gi]
out += ["## .gitignore", "", "- Falta: " + ", ".join(miss) if miss else "- Cubre node_modules, dist, .wrangler, .output, .env, .DS_Store y logs."]
tracked_bad = [f for f in files if re.match(r"^(dist|node_modules|\.wrangler|\.output)/", f) or f.endswith(".env")]
out += [f"- Versionados que no deberían: {len(tracked_bad)}"] + [f"  - {f}" for f in tracked_bad[:10]] + [""]
md = "\n".join(out) + "\n"
if len(sys.argv) > 1:
    open(sys.argv[1], "w", encoding="utf-8").write(md)
print(md)
