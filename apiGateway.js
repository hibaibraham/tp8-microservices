const express = require('express');
const { ApolloServer } = require('@apollo/server');
const { expressMiddleware } = require('@as-integrations/express4');
const cors = require('cors');
const grpc = require('@grpc/grpc-js');
const protoLoader = require('@grpc/proto-loader');
const fs = require('fs');

const resolvers = require('./resolvers');
const typeDefs = fs.readFileSync('./schema.gql', 'utf8');

const movieProtoDefinition = protoLoader.loadSync('movie.proto', {
  keepCase: true, longs: String, enums: String, defaults: true, oneofs: true,
});
const tvShowProtoDefinition = protoLoader.loadSync('tvShow.proto', {
  keepCase: true, longs: String, enums: String, defaults: true, oneofs: true,
});

const movieProto = grpc.loadPackageDefinition(movieProtoDefinition).movie;
const tvShowProto = grpc.loadPackageDefinition(tvShowProtoDefinition).tvShow;

const app = express();

// ── Middlewares globaux ──
app.use(cors());
app.use(express.json());

const server = new ApolloServer({ typeDefs, resolvers });

server.start().then(() => {
  app.use(
    '/graphql',
    cors(),
    express.json(),
    expressMiddleware(server)
  );
});

// ───── REST : Films ─────
app.get('/movies', (req, res) => {
  const client = new movieProto.MovieService('localhost:50051', grpc.credentials.createInsecure());
  client.searchMovies({}, (err, response) => {
    if (err) res.status(500).send(err);
    else res.json(response.movies);
  });
});

app.get('/movies/:id', (req, res) => {
  const client = new movieProto.MovieService('localhost:50051', grpc.credentials.createInsecure());
  client.getMovie({ movie_id: req.params.id }, (err, response) => {
    if (err) res.status(500).send(err);
    else res.json(response.movie);
  });
});

// ───── REST : Séries TV ─────
app.get('/tvshows', (req, res) => {
  const client = new tvShowProto.TVShowService('localhost:50052', grpc.credentials.createInsecure());
  client.searchTvshows({}, (err, response) => {
    if (err) res.status(500).send(err);
    else res.json(response.tv_shows);
  });
});

app.get('/tvshows/:id', (req, res) => {
  const client = new tvShowProto.TVShowService('localhost:50052', grpc.credentials.createInsecure());
  client.getTvshow({ tv_show_id: req.params.id }, (err, response) => {
    if (err) res.status(500).send(err);
    else res.json(response.tv_show);
  });
});

const port = 3000;
app.listen(port, () => {
  console.log(`API Gateway démarré sur http://localhost:${port}`);
});