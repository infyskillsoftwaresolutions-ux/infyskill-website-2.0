# InfySkill website: production image for the Hostinger VPS (see deploy/vps/README.md).

FROM node:24-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund

FROM node:24-alpine AS build
WORKDIR /app
# Read by next.config.ts and baked into the pages at build time.
ARG NEXT_PUBLIC_APP_URL=https://www.infyskill.in
ENV NEXT_PUBLIC_APP_URL=$NEXT_PUBLIC_APP_URL NEXT_TELEMETRY_DISABLED=1
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npm run build

FROM node:24-alpine AS run
WORKDIR /app
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1 PORT=3000 HOSTNAME=0.0.0.0
COPY --from=build --chown=node:node /app/.next/standalone ./
COPY --from=build --chown=node:node /app/.next/static ./.next/static
COPY --from=build --chown=node:node /app/public ./public
# Staff-login and backup command: node scripts/admin.mjs (see deploy/vps/README.md).
COPY --from=build --chown=node:node /app/scripts/admin.mjs ./scripts/admin.mjs
COPY --from=build --chown=node:node /app/lib/server/schema.mjs /app/lib/server/password.mjs ./lib/server/
# Fonts for certificate PDFs. The certificate background (signature, seal) is NOT in the image:
# it lives on the server at /opt/infyskill-website/data/certificate/background.pdf.
COPY --from=build --chown=node:node /app/assets/certificate-fonts ./assets/certificate-fonts
# The admin database lives here; on the server it is the folder /opt/infyskill-website/data.
ENV DATA_DIR=/app/data NODE_OPTIONS=--disable-warning=ExperimentalWarning
RUN mkdir -p /app/data && chown node:node /app/data
USER node
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 \
  CMD wget -q -O /dev/null http://127.0.0.1:3000/ || exit 1
CMD ["node", "server.js"]
