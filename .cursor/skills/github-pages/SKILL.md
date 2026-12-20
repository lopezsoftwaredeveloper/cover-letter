---
name: github-pages
description: >-
  Explica y opera GitHub Pages en este repositorio: hosting estático, user site
  vs project site, origen de publicación, despliegue con GitHub Actions,
  `.nojekyll`, HTTPS y dominios personalizados. Usar al trabajar con GitHub
  Pages, github.io, Settings > Pages, publicar un sitio, custom domain, Jekyll,
  `.nojekyll`, GitHub Actions o el portfolio de este repositorio.
---

# GitHub Pages

Procedimiento para publicar y mantener un sitio estático con GitHub Pages desde este repositorio. Detalle de límites, DNS, HTTPS, troubleshooting y contradicciones: [reference.md](reference.md).

Si un dato no está en este skill, en [reference.md](reference.md) ni en la documentación oficial de GitHub Pages, decir que no está documentado. No presentar como oficiales recetas de SPA, plantillas de Vite, valores TXT de verificación ni límites extra.

## Qué es y qué no es

GitHub Pages es un servicio de hospedaje de sitios estáticos. Toma HTML, CSS y JavaScript de un repositorio, opcionalmente los pasa por un proceso de compilación y publica un sitio.

- No admite lenguajes de servidor como PHP, Ruby o Python.
- Creating a site: Pages busca `index.html`, `index.md` o `README.md` como archivo de entrada.
- Troubleshooting 404: exige `index.html`; el nombre es case-sensitive (`Index.html` y `index.HTML` no funcionan). Citar ambas reglas.
- Al visitar un sitio, GitHub registra y almacena la IP del visitante con fines de seguridad.
- MIME: más de 750 tipos. No se pueden definir MIME custom por archivo o repositorio.
- Página 404 custom: `404.html`, o `404.md` con front matter `permalink: /404.html`, en el origen de publicación. Docs no documentan usarlo como fallback de SPA.

## Contexto de este repositorio

| Dato | Valor |
| --- | --- |
| Owner | `lopezsoftwaredeveloper` |
| Repo | `cover-letter` |
| Tipo de sitio | Project site |
| Rama publicada | `master` (siempre) |
| Remote | `https://github.com/lopezsoftwaredeveloper/cover-letter.git` |

Este portfolio es un **project site**. La URL publicada es:

`https://lopezsoftwaredeveloper.github.io/cover-letter/`

No renombrar el repo a `lopezsoftwaredeveloper.github.io`. No tratar este sitio como user site. No asumir custom domain.

La rama publicada es siempre `master`. Todo lo que está en `master` es lo que se publica. El origen de publicación, el trigger de Actions y cualquier deploy apuntan a `master`. El tutorial get-started de Actions usa `on.push.branches: [main]`; en este repo el trigger es `master`.

`.gitignore` ignora salidas de build como `dist`, `.next` y `out`. Si el origen es una rama, esos archivos no llegan al remoto. Si el origen es Actions, el workflow puede generarlos y subirlos como artefacto.

## User site y project site

| Propiedad | User / organization site | Project site |
| --- | --- | --- |
| Repo | `<owner>.github.io` (minúsculas si el owner tiene mayúsculas) | cualquier otro repo |
| Límite | 1 sitio por cuenta | 1 sitio por repositorio |
| URL por defecto | `http(s)://<owner>.github.io` | `http(s)://<owner>.github.io/<repositoryname>` |

Este portfolio es un project site: repo `cover-letter`, URL `https://lopezsoftwaredeveloper.github.io/cover-letter/`. Si el origen es **Deploy from a branch**, la rama es siempre `master` y la carpeta puede ser `/` o `/docs`.

Si el user/org site tiene custom domain, los project sites de la misma cuenta lo heredan: `www.example.com/<repository>`. Se puede override por repo.

## Quién puede publicar y visibilidad

- Repos públicos: GitHub Free y GitHub Free for organizations.
- Repos públicos y privados: GitHub Pro, Team, Enterprise Cloud, Enterprise Server.
- En Free, el repositorio debe ser público.
- El sitio es público en Internet aunque el repo sea privado (si el plan lo permite).
- Sitios publicados en privado: solo Enterprise Cloud, y solo project sites desde repo privado/interno de organización. No es el caso por defecto de este portfolio.
- Quien configura el origen en **Settings > Pages** necesita admin o maintainer.
- Cambiar visibilidad público/privado del repo cambia la URL del sitio.
- En Free, pasar el repo a privado despublica Pages.

Antes de publicar: quitar secretos y datos sensibles. No usar Pages para contraseñas, tarjetas u otras transacciones sensibles.

## Elegir el origen de publicación

Configurar en **Settings > Pages**. Hay dos orígenes:

1. **Deploy from a branch**: en este repo, siempre la rama `master`; carpeta `/` o `/docs`. Recomendado si no hace falta controlar el build. El archivo de entrada debe estar en el nivel superior de esa carpeta. Si se publica desde rama, Pages usa Jekyll por defecto. Todo lo que está en `master` es lo que se publica.
2. **GitHub Actions**: recomendado si el build no es Jekyll o no se quiere una rama con estáticos compilados. El trigger de publicación es push a `master`. El artefacto debe incluir el archivo de entrada en su nivel superior.

Reglas operativas:

- El sitio siempre se despliega con un workflow de Actions, incluso si el origen es una rama.
- Enlaces simbólicos: hay que publicar con Actions.
- Commits empujados por un workflow con `GITHUB_TOKEN` no disparan un build de Pages cuando el origen es rama.
- Si el sitio no publica desde rama: hace falta push de alguien con admin y email verificado.
- Pages no asocia un workflow concreto a Settings; enlaza la última ejecución que desplegó.
- Publicación visible: hasta 10 minutos. Si tras 1 hora no hay cambios, revisar errores de Jekyll.
- Ver el sitio: **Settings > Pages > Visit site**.
- Unpublish quita el despliegue actual; no borra el sitio. Delete: **Settings > Pages > Deploy from a branch > None**, o borrar el repo.

Elegir así:

- HTML/CSS/JS ya estáticos y no hace falta controlar el build → **Deploy from a branch**.
- Hay build distinto de Jekyll, hay symlinks, o no se quiere una rama de estáticos compilados → **GitHub Actions**.

About Jekyll dice que Actions es el enfoque recomendado para desplegar y automatizar. Configuring a publishing source recomienda rama si no hace falta controlar el build. Distinguir generador y mecanismo de despliegue.

## Checklist del primer publish

```
- [ ] Tratar el sitio como project site: `https://lopezsoftwaredeveloper.github.io/cover-letter/`
- [ ] Publicar siempre desde `master`; lo que está en `master` es lo que se publica
- [ ] Confirmar que el plan permite Pages y, en Free, que el repo es público
- [ ] Quitar secretos y datos sensibles
- [ ] Tener archivo de entrada en el nivel superior del origen
- [ ] Elegir origen: Deploy from a branch o GitHub Actions
- [ ] Si el origen es rama y el generador no es Jekyll: `.nojekyll` vacío en la raíz del origen
- [ ] Si el origen es Actions: Source = GitHub Actions y workflow con trigger en `master`
- [ ] Assets y rutas bajo `/cover-letter/`
- [ ] Settings > Pages: configurar Source y Save
- [ ] Esperar hasta 10 minutos y abrir Settings > Pages > Visit site
- [ ] Comprobar que no hay secretos en el sitio publicado
```

Ruta de UI documentada para origen rama:

1. Repositorio del sitio → **Settings** → **Pages**
2. **Build and deployment** → **Source** → **Deploy from a branch**
3. Elegir siempre la rama `master` y, si aplica, carpeta `/` o `/docs`
4. **Save**

Ruta de UI documentada para Actions:

1. **Settings** → **Pages**
2. **Source** → **GitHub Actions**
3. Usar una plantilla sugerida o un workflow propio en `.github/workflows/`

## Workflow mínimo de GitHub Actions

Flujo documentado:

1. Trigger: push a `master`, o ejecución manual. La rama publicada es siempre `master`.
2. `actions/checkout`
3. Build si hace falta
4. `actions/upload-pages-artifact`
5. `actions/deploy-pages` si el trigger fue push a la rama por defecto; se omite en pull request

Requisitos de deploy:

- mínimo `pages: write` e `id-token: write`
- el ejemplo de docs también usa `contents: read`
- `needs` debe apuntar al job de build
- environment por defecto: `github-pages`
- `url:` para exponer la URL publicada

Versiones de docs.github.com Pages / tutorial get-started:

- `actions/checkout@v6`
- `actions/configure-pages@v5`
- `actions/upload-pages-artifact@v4`
- `actions/deploy-pages@v4`

Si se citan versiones de starter workflows, decir que salen de `actions/starter-workflows/pages`. Preferir las versiones de docs.github.com.

Artefacto: gzip con un único tar; tar < 10 GB; sin symlinks ni hard links.

Workflow de HTML estático sin build, adaptado del tutorial get-started a la rama `master` de este repo:

```yaml
name: Deploy to GitHub Pages

on:
  push:
    branches:
      - master

permissions:
  contents: read
  pages: write
  id-token: write

jobs:
  deploy:
    runs-on: ubuntu-latest
    environment:
      name: github-pages
      url: ${{ steps.deployment.outputs.page_url }}
    steps:
      - name: Checkout
        uses: actions/checkout@v6
      - name: Setup Pages
        uses: actions/configure-pages@v5
      - name: Upload artifact
        uses: actions/upload-pages-artifact@v4
        with:
          path: '.'
      - name: Deploy to GitHub Pages
        id: deployment
        uses: actions/deploy-pages@v4
```

`path: '.'` sube el repositorio tal cual. Si hay un paso de build, subir la carpeta de salida de ese build. El workflow publica lo que está en `master`. No hay plantilla oficial de Vite en docs de Pages. No presentar un YAML de Vite como oficial.

## Jekyll y `.nojekyll`

- Jekyll es el generador con soporte integrado. Docs: “We recommend using Jekyll with GitHub Pages.”
- Distinguir generador y despliegue: “While the `github-pages` gem remains supported for some workflows, GitHub Actions is now the recommended approach for deploying and automating GitHub Pages sites.”
- Jekyll no tiene soporte oficial en Windows.
- Por defecto Jekyll no construye: `/node_modules`, `/vendor`, rutas que empiezan por `_`, `.` o `#`, que terminan en `~`, o excluidas en `_config.yml`. Se pueden incluir con `include`.
- Plugins no soportados: Pages no puede construir; generar en local y subir estáticos.
- Preview local Jekyll: `bundle exec jekyll serve` en `http://localhost:4000`.

`.nojekyll`: archivo vacío en la raíz del origen de publicación. Desactiva el build de Jekyll cuando se publica desde rama y se usa otro generador. Pages no documenta que `.nojekyll` sea obligatorio con origen Actions.

Alternativa documentada a un workflow de Actions para otro generador: `.nojekyll` vacío en la raíz del origen y build local.

## Base path del project site

En un project site, assets y rutas viven bajo `/<repositoryname>/`, salvo custom domain que quite ese prefijo.

Para este repo, el prefijo por defecto es `/cover-letter/`.

Ejemplo oficial: `/about/contact-us.md` en un project site se publica como `https://<user>.github.io/<repository>/about/contact-us.html`.

Jekyll documenta `baseurl: /REPOSITORY-NAME/`. Docs no dan receta HTML no-Jekyll ni SPA. No inventar esa receta.

## HTTPS y custom domain

HTTPS:

- Sitios `github.io` creados después del 15 de junio de 2016 se sirven por HTTPS automáticamente.
- Todos los sitios, incluidos custom domains bien configurados, soportan HTTPS y **Enforce HTTPS**.
- Admin puede activar **Enforce HTTPS** en **Settings > Pages**.
- Dominio completo < 64 caracteres para emitir certificado.
- Contenido mixto: cambiar assets `http://` a `https://`.
- Plazos de **Enforce HTTPS** y DNS: ver [reference.md](reference.md).

Custom domain, solo si el usuario lo pide:

- Tipos: `www`, subdominio custom, apex.
- Verificar el dominio antes de añadirlo al repo.
- Añadir el dominio en GitHub ANTES de configurar DNS (riesgo de takeover).
- No usar wildcards `*.example.com`.
- Subdominio: `CNAME` a `<user>.github.io` o `<organization>.github.io`, SIN nombre de repo y SIN `*.pages.github.io`.
- `www` es el tipo más estable. Recomiendan apex + `www`. GitHub redirige entre ambos si DNS está bien.
- Apex: `A` a las IPv4 de Pages, o `ALIAS`/`ANAME` a `USERNAME.github.io` / `ORGANIZATION.github.io`. Opcional `AAAA`. Las IPs están en [reference.md](reference.md).
- Publicación desde rama: al guardar el dominio, GitHub crea un commit con archivo `CNAME` en la raíz de la rama de origen.
- Publicación con Actions: no se crea `CNAME`; un `CNAME` existente se ignora. Configurar dominio en Settings o API.
- Un archivo `CNAME` en el repo no añade ni quita el dominio por sí solo.
- Verificar dominio: Settings de perfil/organización > Pages (no Settings del repo). TXT `_github-pages-challenge-USERNAME.DOMAIN`. El valor TXT lo genera la UI; no inventarlo.
- Si Pages está deshabilitado y el DNS sigue apuntando a GitHub, hay riesgo de takeover.
- En Windows no hay `dig`; usar `Resolve-DnsName` o BIND.

No configurar custom domain ni DNS sin pedido explícito del usuario.

## Límites de uso para este portfolio

Pages no está pensado ni permitido como hosting de negocio online, e-commerce, ni sitios cuyo fin principal sea facilitar transacciones comerciales o SaaS comercial.

Un portfolio personal / consultoría que informa y ofrece contacto encaja como sitio sobre uno mismo. Mantenerlo así: páginas informativas y contacto. No convertirlo en checkout, login de clientes, ni SaaS.

Límites relevantes:

- 1 user/org site por cuenta
- sitio publicado: máximo 1 GB
- deploy timeout: 10 minutos
- bandwidth soft: 100 GB/mes
- rate limit: HTTP 429
- si se exceden cuotas, GitHub puede dejar de servir el sitio o sugerir CDN / otro hosting

Tabla completa, repo fuente recomendado 1 GB, builds soft 10/hora y la excepción de workflow custom de Actions: [reference.md](reference.md).

## Otras reglas

- Submódulos: solo repos públicos; URL `https://` de solo lectura, también en submódulos anidados (`.gitmodules`).

## Cuándo abrir reference.md

Leer [reference.md](reference.md) cuando haga falta:

- IPs y registros DNS de apex, subdominio o `www`
- tabla completa de límites
- catálogo de troubleshooting (404, Jekyll, HTTPS, custom domain)
- unpublish y delete
- plazos de HTTPS / DNS
- contradicciones entre páginas de docs
- URLs de las fuentes oficiales
