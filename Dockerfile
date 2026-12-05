FROM node:14.21.3-bullseye

RUN apt-get update && apt-get install -y --no-install-recommends \
  graphicsmagick \
  ghostscript \
  && rm -rf /var/lib/apt/lists/*

WORKDIR /app

COPY package.json yarn.lock ./
COPY providers ./providers

RUN yarn install --frozen-lockfile

COPY . .

RUN yarn build

EXPOSE 1337

CMD ["yarn", "start"]

