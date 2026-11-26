FROM node:20-alpine
WORKDIR /app
COPY services/legacy-soap/package*.json ./
RUN npm ci --omit=dev
COPY services/legacy-soap/src ./src
COPY contracts/wsdl/cruz_del_sur_legacy.wsdl ./contracts/wsdl/cruz_del_sur_legacy.wsdl
ENV PORT=4004
ENV WSDL_PATH=/app/contracts/wsdl/cruz_del_sur_legacy.wsdl
EXPOSE 4004
CMD ["node", "src/index.js"]
