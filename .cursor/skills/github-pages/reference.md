# Referencia de GitHub Pages

Detalle de límites, DNS, HTTPS, Actions, Jekyll, troubleshooting, unpublish/delete y contradicciones. Hechos tomados de la documentación oficial relevada el 2026-12-20. Si un dato no aparece aquí, no está documentado en ese relevamiento.

Preferir las páginas en inglés (`/en/pages/...`) cuando el español esté truncado o mal traducido. Las 10 URLs de getting started listadas abajo se leyeron también en español (`/es/pages/...`); el contenido operativo coincide, con traducciones a veces incompletas.

## Índice

- [Implicaciones actuales de este repositorio](#implicaciones-actuales-de-este-repositorio)
- [Qué es GitHub Pages](#qué-es-github-pages)
- [Quién puede usarlo](#quién-puede-usarlo)
- [Tipos de sitio](#tipos-de-sitio)
- [Crear y publicar](#crear-y-publicar)
- [Límites](#límites)
- [Jekyll y `.nojekyll`](#jekyll-y-nojekyll)
- [GitHub Actions](#github-actions)
- [HTTPS](#https)
- [Dominios personalizados y DNS](#dominios-personalizados-y-dns)
- [Troubleshooting](#troubleshooting)
- [Unpublish y delete](#unpublish-y-delete)
- [Otras reglas](#otras-reglas)
- [Contradicciones documentadas](#contradicciones-documentadas)
- [Fuentes](#fuentes)

## Implicaciones actuales de este repositorio

Hechos del workspace, no de GitHub Docs:

- Remote: `https://github.com/lopezsoftwaredeveloper/cover-letter.git`
- Owner: `lopezsoftwaredeveloper`
- Repo: `cover-letter`
- Nombre completo: `lopezsoftwaredeveloper/cover-letter`
- Tipo de sitio: project site
- Rama publicada: siempre `master` (trackea `origin/master`)
- Contenido actual: `README.md` y `.gitignore` (este último ignora `dist`, `.next`, `node_modules`, entre otros)

Este portfolio es un project site. La URL publicada es:

`https://lopezsoftwaredeveloper.github.io/cover-letter/`

No renombrar el repo a `lopezsoftwaredeveloper.github.io`. No tratar este sitio como user site.

La rama publicada es siempre `master`. Todo lo que está en `master` es lo que se publica.

El tutorial get-started asume la rama `main`. En este repo el trigger y el origen de publicación son `master`.

## Qué es GitHub Pages

GitHub Pages es un servicio de hospedaje de sitios estáticos. Toma HTML, CSS y JavaScript de un repositorio, opcionalmente los pasa por un proceso de compilación y publica un sitio.

No admite lenguajes de servidor como PHP, Ruby o Python.

Al visitar un sitio, GitHub registra y almacena la IP del visitante con fines de seguridad.

Fuentes:

- https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages
- https://docs.github.com/en/pages/getting-started-with-github-pages/creating-a-github-pages-site

## Quién puede usarlo

- Repos públicos: GitHub Free y GitHub Free for organizations.
- Repos públicos y privados: GitHub Pro, Team, Enterprise Cloud, Enterprise Server.
- En Free, el repositorio debe ser público.
- El sitio es público en Internet aunque el repo sea privado (si el plan lo permite). Quitar datos sensibles antes de publicar.
- Sitios publicados en privado: solo Enterprise Cloud, y solo sitios de proyecto desde repo privado o interno de organización. Un sitio privado solo es accesible para personas con acceso de lectura al repositorio. No se puede gestionar el control de acceso de un organization site. Ese no es el caso por defecto.

Fuentes:

- https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages
- https://docs.github.com/en/pages/getting-started-with-github-pages/creating-a-github-pages-site
- https://docs.github.com/en/pages/getting-started-with-github-pages/about-privately-published-github-pages-sites

## Tipos de sitio

| Propiedad | Usuario / organización | Proyecto |
| --- | --- | --- |
| Repo | `<owner>.github.io` (minúsculas si el owner tiene mayúsculas) | cualquier otro repo |
| Límite | 1 sitio por cuenta | 1 sitio por repositorio |
| URL por defecto | `http(s)://<owner>.github.io` | `http(s)://<owner>.github.io/<repositoryname>` |

Fuente: https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages

La tabla de what-is dice que los archivos de un project site están “in a folder”. La guía de publishing source permite raíz `/` o `/docs`. Preferir la guía de publishing source para la carpeta:

https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site

En un project site, assets y rutas viven bajo `/<repositoryname>/` salvo custom domain que quite ese prefijo. Jekyll documenta `baseurl: /REPOSITORY-NAME/`. Docs no dan receta HTML no-Jekyll ni SPA.

Ejemplo oficial: `/about/contact-us.md` en project site → `https://<user>.github.io/<repository>/about/contact-us.html`

## Crear y publicar

Pages busca `index.html`, `index.md` o `README.md` como archivo de entrada.

- Rama + carpeta: el archivo de entrada debe estar en el nivel superior de esa carpeta.
- Actions: el artefacto debe incluir el archivo de entrada en su nivel superior.

Troubleshooting 404 insiste en `index.html` y en que el nombre es case-sensitive (`Index.html` y `index.HTML` no funcionan). No colapsar ambas reglas: citar creating-a-site para archivos aceptados y 404-troubleshooting para el caso de fallo.

Configurar origen: Settings > Pages. Quien configura el origen necesita admin o maintainer.

Dos orígenes:

1. **Deploy from a branch**: docs permiten cualquier rama; carpeta `/` o `/docs`. Recomendado si no hace falta controlar el build. En este portfolio la rama publicada es siempre `master`.
2. **GitHub Actions**: recomendado si el build no es Jekyll o no se quiere una rama con estáticos compilados. En este portfolio el trigger de publicación es `master`.

Si se publica desde rama, Pages usa Jekyll por defecto.

Para otro generador: workflow de Actions; alternativa documentada: `.nojekyll` vacío en la raíz del origen de publicación y build local.

El sitio siempre se despliega con un workflow de Actions, incluso si el origen es una rama.

Commits empujados por un workflow con `GITHUB_TOKEN` no disparan un build de Pages (origen rama).

Si el sitio no publica desde rama: hace falta push de alguien con admin y email verificado.

Enlaces simbólicos: hay que publicar con Actions.

Publicación visible: hasta 10 minutos; si tras 1 hora no hay cambios, revisar errores de Jekyll.

UI para ver el sitio: Settings > Pages > Visit site.

MIME: más de 750 tipos; no se pueden definir MIME custom por archivo o repo. Se pueden agregar o modificar tipos MIME vía el proyecto mime-db.

Runners estándar de GitHub Actions: gratis en repositorios públicos. En privados e internos hay cargo tras el cómputo incluido en el plan.

Si se elige `/docs` y luego se borra esa carpeta, el build falla por carpeta `/docs` ausente.

Reejecutar un workflow de un sitio publicado desde rama construye y despliega el último commit de la rama de publicación, no el commit de la ejecución original.

Fuentes:

- https://docs.github.com/en/pages/getting-started-with-github-pages/creating-a-github-pages-site
- https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site
- https://docs.github.com/en/pages/getting-started-with-github-pages/troubleshooting-404-errors-for-github-pages-sites

## Límites

Fuente: https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits

- Pages no está pensado ni permitido como hosting de negocio online, e-commerce, ni sitios cuyo fin principal sea facilitar transacciones comerciales o SaaS comercial.
- Un portfolio personal / consultoría que informa y ofrece contacto encaja como sitio sobre uno mismo; no convertirlo en checkout, login de clientes, ni SaaS.
- No usar para transacciones sensibles (contraseñas, tarjetas).
- 1 user/org site por cuenta
- Repo fuente: recomendado 1 GB
- Sitio publicado: máximo 1 GB
- Deploy timeout: 10 minutos
- Bandwidth soft: 100 GB/mes
- Builds soft: 10/hora; NO aplica si se publica con workflow custom de Actions
- Rate limit: HTTP 429
- Si se exceden cuotas, GitHub puede dejar de servir el sitio o sugerir CDN / otro hosting
- El uso también está sujeto a los Términos de servicio de GitHub (esquemas de enriquecimiento rápido, contenido sexualmente obsceno, contenido o actividad violenta o amenazante)
- Ejercicio educativo que copia un sitio existente: permitido si se escribe el código, el sitio no recopila datos de usuario y hay un aviso visible de que no está asociado al original

## Jekyll y `.nojekyll`

Fuente: https://docs.github.com/en/pages/setting-up-a-github-pages-site-with-jekyll/about-github-pages-and-jekyll

Jekyll es el generador con soporte integrado.

Cita oficial: “We recommend using Jekyll with GitHub Pages.”

Cita oficial: “While the `github-pages` gem remains supported for some workflows, GitHub Actions is now the recommended approach for deploying and automating GitHub Pages sites.”

Distinguir generador vs mecanismo de despliegue: Jekyll es el generador con soporte integrado; Actions es el enfoque recomendado para desplegar y automatizar.

Jekyll no tiene soporte oficial en Windows.

Por defecto Jekyll no construye: `/node_modules`, `/vendor`, rutas que empiezan por `_`, `.` o `#`, que terminan en `~`, o excluidas en `_config.yml`. Se pueden incluir con `include`.

`.nojekyll`: archivo vacío en la raíz del origen de publicación para desactivar el build de Jekyll cuando se publica desde rama y se usa otro generador.

Pages no documenta que `.nojekyll` sea obligatorio con origen Actions.

Plugins no soportados: Pages no puede construir; generar en local y subir estáticos.

Preview local Jekyll: `bundle exec jekyll serve` en `http://localhost:4000`. Pages no documenta un preview genérico para Vite u otros bundlers.

Fuente de preview local: https://docs.github.com/en/pages/setting-up-a-github-pages-site-with-jekyll/testing-your-github-pages-site-locally-with-jekyll

## GitHub Actions

Flujo general documentado:

1. Trigger: push a la rama por defecto, o ejecución manual.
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
- Pages no asocia un workflow concreto a Settings; enlaza la última ejecución que desplegó

Las plantillas usan el entorno `github-pages`. Si no existe, se crea solo. Docs recomiendan una regla de protección para que solo la rama por defecto despliegue a ese entorno.

### Versiones de actions

Versiones en docs Pages / tutorial get-started (2026-12-20):

- `actions/checkout@v6`
- `actions/configure-pages@v5`
- `actions/upload-pages-artifact@v4`
- `actions/deploy-pages@v4`
- `actions/jekyll-build-pages@v1` (ejemplo Jekyll)

Starter workflows (`actions/starter-workflows/pages`) usan otras versiones: `checkout@v4`, `upload-pages-artifact@v3`, `deploy-pages@v5`. Si se citan versiones, decir de qué página salen. Preferir las versiones de docs.github.com Pages / get-started.

### Artefacto

Artefacto: gzip con un único tar; tar < 10 GB; sin symlinks ni hard links.

### Workflow mínimo oficial

Workflow mínimo oficial de HTML estático sin build, del tutorial:

https://docs.github.com/en/get-started/start-your-journey/deploying-your-website-automatically

Ese tutorial usa `on.push.branches: [main]` y `path: '.'`. En este repo la rama publicada es siempre `master`: el trigger es `master`.

No hay plantilla oficial de Vite en docs de Pages. No presentar un YAML de Vite como oficial.

Fuentes:

- https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages
- https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site
- https://docs.github.com/en/get-started/start-your-journey/deploying-your-website-automatically

## HTTPS

Fuente: https://docs.github.com/en/pages/getting-started-with-github-pages/securing-your-github-pages-site-with-https

- Sitios `github.io` creados después del 15 de junio de 2016 se sirven por HTTPS automáticamente.
- Todos los sitios, incluidos custom domains bien configurados, soportan HTTPS y Enforce HTTPS.
- Admin puede activar Enforce HTTPS en Settings > Pages.
- Dominio completo < 64 caracteres para emitir certificado.
- Custom domain: GitHub pide certificado a Let's Encrypt tras chequeo DNS.
- Si el proceso no termina, docs de HTTPS indican Remove y volver a guardar el dominio.
- Contenido mixto: cambiar assets `http://` a `https://`.
- Registros `A`/`AAAA`/`ALIAS`/`ANAME` extra en `@`, o `CNAME` extra en el subdominio, pueden impedir generar el certificado.

Plazos de Enforce HTTPS / HTTPS según página:

- Hasta 24 horas para que Enforce HTTPS esté disponible: https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site
- Hasta 1 hora para que el sitio quede disponible por HTTPS tras configurar el custom domain: https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/troubleshooting-custom-domains-and-github-pages
- “may take some time”: https://docs.github.com/en/pages/getting-started-with-github-pages/securing-your-github-pages-site-with-https

Si hay registros CAA, al menos uno debe tener el valor `letsencrypt.org`. Fuente: troubleshooting custom domains.

## Dominios personalizados y DNS

Fuentes:

- https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/about-custom-domains-and-github-pages
- https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site
- https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/verifying-your-custom-domain-for-github-pages
- https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/troubleshooting-custom-domains-and-github-pages

Tipos: `www`, subdominio custom, apex.

- Recomiendan verificar el dominio antes de añadirlo al repo.
- Añadir el dominio en GitHub ANTES de configurar DNS (riesgo de takeover).
- No usar wildcards `*.example.com`.
- Admin configura el custom domain del repositorio.

### Apex

Apex: `A` a las 4 IPv4, o `ALIAS`/`ANAME` a `USERNAME.github.io` / `ORGANIZATION.github.io`. Opcional `AAAA`. Si se usa IPv6, docs recomiendan un registro `A` además del `AAAA`.

IPv4:

- `185.199.108.153`
- `185.199.109.153`
- `185.199.110.153`
- `185.199.111.153`

IPv6:

- `2606:50c0:8000::153`
- `2606:50c0:8001::153`
- `2606:50c0:8002::153`
- `2606:50c0:8003::153`

### Subdominio y `www`

Subdominio: `CNAME` a `<user>.github.io` o `<organization>.github.io`, SIN nombre de repo y SIN `*.pages.github.io`.

`www` es el tipo más estable porque no depende de cambios de IP de GitHub.

Recomiendan apex + `www`. GitHub redirige entre ambos si DNS está bien. No se puede configurar un dominio que empiece por `www.www.`.

No apuntar el subdominio custom al apex: docs advierten problemas para forzar HTTPS y que el subdominio puede no llegar al sitio.

### Archivo `CNAME`

- Publicación desde rama: al guardar el dominio, GitHub crea un commit con archivo `CNAME` en la raíz de la rama de origen. También se puede añadir o actualizar a mano.
- El nombre del archivo debe estar todo en mayúsculas: `CNAME`.
- El archivo solo puede contener un dominio, y solo el nombre de dominio.
- El dominio debe ser único en todos los sitios de GitHub Pages.
- Un force-push de un generador estático puede borrar el `CNAME`. Si se construye en local, hacer pull del commit que añadió el `CNAME`.
- Publicación con Actions: no se crea `CNAME`; un `CNAME` existente se ignora. Configurar dominio en Settings o API.
- Un archivo `CNAME` en el repo NO añade ni quita el dominio por sí solo.

### Propagación, herencia y verificación

DNS puede tardar hasta 24 h. En Windows no hay `dig`; usar `Resolve-DnsName` o BIND.

Si el user/org site tiene custom domain, los project sites de la misma cuenta lo heredan: `www.example.com/<repository>`. Se puede override por repo. Las URLs de project sites publicados en privado no se ven afectadas por ese dominio.

Verificar dominio: Settings de perfil/organización > Pages (no Settings del repo). TXT `_github-pages-challenge-USERNAME.example.com` o `_github-pages-challenge-ORGANIZATION.example.com`. El valor TXT lo genera la UI; no inventarlo. Mantener el TXT para que el dominio siga verificado. Verificar `example.com` protege subdominios inmediatos, no subdominios de segundo nivel cubiertos por un wildcard.

Si el dominio está en uso por otro usuario/organización y no está verificado por ellos, verificarlo lo libera. Si ya está verificado por otro, la liberación no funciona.

Si Pages está deshabilitado y el DNS sigue apuntando a GitHub, hay riesgo de takeover. Si el dominio no está verificado, actualizar o quitar el DNS de inmediato.

Dominios no soportados: más de un apex; más de un `www`; apex + subdominio custom que no sea `www`.

IDN: introducirlo en Punycode.

## Troubleshooting

### 404

Fuente: https://docs.github.com/en/pages/getting-started-with-github-pages/troubleshooting-404-errors-for-github-pages-sites

- Revisar GitHub Status.
- DNS del custom domain.
- Si el sitio es privado y hay 404, limpiar caché del navegador.
- Troubleshooting 404 insiste en `index.html` en el nivel superior del origen o del artefacto.
- El nombre es case-sensitive: `Index.html` y `index.HTML` no funcionan.
- Creating a site acepta `index.html`, `index.md` o `README.md`. Citar creating-a-site para archivos aceptados y 404-troubleshooting para el caso de fallo.
- El contenido debe estar en el directorio raíz de la fuente.
- El `CNAME` DNS debe ir a `<USER>.github.io` / `<ORGANIZATION>.github.io` sin nombre de repo.
- Landing OK pero enlaces rotos tras añadir o quitar custom domain: cambiar la ruta no reconstruye; hay que forzar rebuild.
- Publishing source: la rama origen puede ser cualquiera. Troubleshooting 404: debe ser `main` o la default. Preferir la página de publishing source; mencionar la otra.
- Hace falta un commit de alguien con admin.
- Cambiar visibilidad público/privado cambia la URL hasta reconstruir.
- Repo privado: comprobar que la suscripción de pago sigue activa. Si se renueva el plan, el sitio se vuelve a desplegar solo.

### Publicación que no aparece

- Publicación visible: hasta 10 minutos.
- Si tras 1 hora no hay cambios, revisar errores de Jekyll.
- Si el sitio no publica desde rama: hace falta push de alguien con admin y email verificado.
- Commits empujados por un workflow con `GITHUB_TOKEN` no disparan un build de Pages (origen rama).
- UI para ver el sitio: Settings > Pages > Visit site.

### Custom domain y HTTPS

- DNS puede tardar hasta 24 h.
- En Windows no hay `dig`; usar `Resolve-DnsName` o BIND.
- Contenido mixto: cambiar assets `http://` a `https://`.
- Tras configurar custom domain, Enforce HTTPS / HTTPS: ver plazos en [HTTPS](#https) y citar la página concreta.
- Tras actualizar DNS, puede hacer falta quitar y volver a añadir el custom domain para disparar HTTPS.
- CAA: al menos un registro `letsencrypt.org`.
- Dominio “already in use”: verificarlo primero.
- Tras cambiar o quitar el dominio, limpiar caché del navegador.

### Jekyll

- Si se publica desde rama, Pages usa Jekyll por defecto.
- Rutas que Jekyll no construye por defecto: `/node_modules`, `/vendor`, rutas que empiezan por `_`, `.` o `#`, que terminan en `~`, o excluidas en `_config.yml`.
- Plugins no soportados: Pages no puede construir; generar en local y subir estáticos.
- Jekyll no tiene soporte oficial en Windows.
- Carpeta `/docs` elegida y luego eliminada: error de carpeta `/docs` ausente.

### Actions

- El artefacto debe incluir el archivo de entrada en su nivel superior.
- Artefacto: gzip con un único tar; tar < 10 GB; sin symlinks ni hard links.
- Deploy mínimo: `pages: write` e `id-token: write`.
- `actions/deploy-pages` se omite en pull request.
- Enlaces simbólicos: hay que publicar con Actions.

### 404 custom

Fuente: https://docs.github.com/en/pages/getting-started-with-github-pages/creating-a-custom-404-page-for-your-github-pages-site

404 custom: `404.html` o `404.md` con `permalink: /404.html`. El archivo va en el origen de publicación del sitio. Docs no documentan usarlo como fallback de SPA.

## Unpublish y delete

Unpublish ≠ delete. Admin o maintainer pueden unpublish o delete.

Unpublish quita el despliegue actual; el sitio deja de estar disponible; settings y contenido del repo no cambian.

UI de unpublish: página principal del repositorio → bajo **GitHub Pages**, junto a **Your site is live at** → **Unpublish site**.

Reactivar con Actions: una ejecución correcta del workflow crea un despliegue nuevo.

Reactivar publicando desde rama: configurar el origen de rama y hacer commit al origen.

Delete:

- borrar el repositorio, o
- Settings → Pages → Source → **Deploy from a branch** (aunque el sitio use Actions) → rama **`None`** → Save.

Fuentes:

- https://docs.github.com/en/pages/getting-started-with-github-pages/unpublishing-a-github-pages-site
- https://docs.github.com/en/pages/getting-started-with-github-pages/deleting-a-github-pages-site

Cambiar visibilidad público/privado del repo cambia la URL del sitio.

En Free, pasar el repo a privado despublica Pages.

Si Pages está deshabilitado y el DNS sigue apuntando a GitHub, hay riesgo de takeover.

Tras borrar un sitio privado, un push a una rama `gh-pages` puede crear un sitio nuevo público si el plan y la política lo permiten.

## Otras reglas

- Submódulos: si el repo los tiene, su contenido se extrae automáticamente al compilar el sitio. Solo repos públicos; URL `https://` de solo lectura, también en anidados; se cambia en `.gitmodules`. Fuente: https://docs.github.com/en/pages/getting-started-with-github-pages/using-submodules-with-github-pages
- Project site: assets y rutas viven bajo `/<repositoryname>/` salvo custom domain que quite ese prefijo.
- MIME: más de 750 tipos; no se pueden definir MIME custom por archivo o repo.
- El sitio es público en Internet aunque el repo sea privado (si el plan lo permite). Quitar datos sensibles antes de publicar.
- Bajar de Pro a Free despublica sitios publicados desde repos privados.
- Transferir un repo privado a una cuenta personal Free: se pierde Pages y se despublica el sitio.

## Contradicciones documentadas

No ocultar estas contradicciones. Registrar ambos lados y qué página preferir.

### 1. Rama de origen

- Publishing source: la rama origen puede ser cualquiera.
  Fuente: https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site
- Troubleshooting 404: debe ser `main` o la default.
  Fuente: https://docs.github.com/en/pages/getting-started-with-github-pages/troubleshooting-404-errors-for-github-pages-sites
- Preferir la página de publishing source; mencionar la otra.
- En este portfolio la rama publicada es siempre `master`, que es la rama por defecto actual.

### 2. Archivo de entrada

- Creating a site: entrada `index.html` / `index.md` / `README.md`.
  Fuente: https://docs.github.com/en/pages/getting-started-with-github-pages/creating-a-github-pages-site
- 404 troubleshooting: `index.html`.
  Fuente: https://docs.github.com/en/pages/getting-started-with-github-pages/troubleshooting-404-errors-for-github-pages-sites
- No colapsar ambas reglas: citar creating-a-site para archivos aceptados y 404-troubleshooting para el caso de fallo.

### 3. Rama vs Actions como recomendación

- Configuring source recomienda rama si no hace falta controlar el build.
  Fuente: https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site
- About Jekyll dice que Actions es el enfoque recomendado para desplegar y automatizar.
  Fuente: https://docs.github.com/en/pages/setting-up-a-github-pages-site-with-jekyll/about-github-pages-and-jekyll
- Distinguir generador vs mecanismo de despliegue.

### 4. Versiones de actions

- Docs Pages / tutorial get-started (2026-12-20): `actions/checkout@v6`, `actions/configure-pages@v5`, `actions/upload-pages-artifact@v4`, `actions/deploy-pages@v4`, `actions/jekyll-build-pages@v1`.
- Starter workflows (`actions/starter-workflows/pages`): `checkout@v4`, `upload-pages-artifact@v3`, `deploy-pages@v5`.
- Si se citan versiones, decir de qué página salen. Preferir las versiones de docs.github.com Pages / get-started.

### 5. Rama `main` vs `master`

- Tutorial get-started asume rama `main` (`on.push.branches: [main]`).
  Fuente: https://docs.github.com/en/get-started/start-your-journey/deploying-your-website-automatically
- Este portfolio publica siempre desde `master`. Todo lo que está en `master` es lo que se publica.
- Si se usa ese workflow, el trigger es `master`.

### 6. Archivo `CNAME`

- pages.github.com (marketing) aún habla de crear archivo `CNAME`.
- Docs actuales dicen que Settings/API configuran el dominio y que con Actions el `CNAME` se ignora.
  Fuentes:
  - https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site
  - https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site
- Preferir docs actuales: un archivo `CNAME` en el repo NO añade ni quita el dominio por sí solo.

### Otras tensiones documentadas

- Carpeta de project site: la tabla de what-is dice “in a folder”; publishing source permite `/` o `/docs`. Preferir publishing source para la carpeta.
- Enforce HTTPS / HTTPS tras custom domain: 24 horas, 1 hora, o “some time”, según la página. Citar la página concreta.

## Fuentes

Getting started, inglés y español:

- https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages
- https://docs.github.com/es/pages/getting-started-with-github-pages/what-is-github-pages
- https://docs.github.com/en/pages/getting-started-with-github-pages/creating-a-github-pages-site
- https://docs.github.com/es/pages/getting-started-with-github-pages/creating-a-github-pages-site
- https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site
- https://docs.github.com/es/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site
- https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages
- https://docs.github.com/es/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages
- https://docs.github.com/en/pages/getting-started-with-github-pages/troubleshooting-404-errors-for-github-pages-sites
- https://docs.github.com/es/pages/getting-started-with-github-pages/troubleshooting-404-errors-for-github-pages-sites
- https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits
- https://docs.github.com/es/pages/getting-started-with-github-pages/github-pages-limits
- https://docs.github.com/en/pages/getting-started-with-github-pages/securing-your-github-pages-site-with-https
- https://docs.github.com/es/pages/getting-started-with-github-pages/securing-your-github-pages-site-with-https
- https://docs.github.com/en/pages/getting-started-with-github-pages/creating-a-custom-404-page-for-your-github-pages-site
- https://docs.github.com/es/pages/getting-started-with-github-pages/creating-a-custom-404-page-for-your-github-pages-site
- https://docs.github.com/en/pages/getting-started-with-github-pages/unpublishing-a-github-pages-site
- https://docs.github.com/es/pages/getting-started-with-github-pages/unpublishing-a-github-pages-site
- https://docs.github.com/en/pages/getting-started-with-github-pages/deleting-a-github-pages-site
- https://docs.github.com/es/pages/getting-started-with-github-pages/deleting-a-github-pages-site
- https://docs.github.com/en/pages/getting-started-with-github-pages/using-submodules-with-github-pages
- https://docs.github.com/es/pages/getting-started-with-github-pages/using-submodules-with-github-pages
- https://docs.github.com/en/pages/getting-started-with-github-pages/about-privately-published-github-pages-sites
- https://docs.github.com/en/pages/setting-up-a-github-pages-site-with-jekyll/about-github-pages-and-jekyll
- https://docs.github.com/en/pages/setting-up-a-github-pages-site-with-jekyll/testing-your-github-pages-site-locally-with-jekyll
- https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/about-custom-domains-and-github-pages
- https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site
- https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/verifying-your-custom-domain-for-github-pages
- https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/troubleshooting-custom-domains-and-github-pages
- https://docs.github.com/en/get-started/start-your-journey/deploying-your-website-automatically
- https://pages.github.com/ (marketing; no preferir frente a docs actuales)
