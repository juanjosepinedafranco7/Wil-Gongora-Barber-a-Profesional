FROM node:24-alpine
WORKDIR /app
COPY package.json server.js ./
COPY index.html ./index.html
COPY css ./css
COPY js ./js
ENV PORT=3000
ENV DATA_DIR=/data
EXPOSE 3000
CMD ["npm", "start"]
