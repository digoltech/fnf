FROM node:24-bookworm-slim
WORKDIR /web
ENV NEXT_TELEMETRY_DISABLED=1 API_ORIGIN=http://api:8000
RUN npm install -g pnpm@11.25.0
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN pnpm install --frozen-lockfile
COPY . .
RUN pnpm build && chown -R node:node .next
USER node
CMD ["node","node_modules/next/dist/bin/next","start","-H","0.0.0.0"]
