# > based image comming with node.js and npm package manager pre-installed
FROM node:20-alpine

# > installing angular cli for using angular 'ng' cli command
RUN npm install -g @angular/cli

WORKDIR /client

EXPOSE 4200

CMD [ "ng", "serve",  "--host", "0.0.0.0" ]
