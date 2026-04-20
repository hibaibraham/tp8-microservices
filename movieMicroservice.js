const grpc = require('@grpc/grpc-js');
const protoLoader = require('@grpc/proto-loader');

const movieProtoPath = 'movie.proto';
const movieProtoDefinition = protoLoader.loadSync(movieProtoPath, {
  keepCase: true,
  longs: String,
  enums: String,
  defaults: true,
  oneofs: true,
});

const movieProto = grpc.loadPackageDefinition(movieProtoDefinition).movie;

const movieService = {
  getMovie: (call, callback) => {
    const movie = {
      id: call.request.movie_id,
      title: 'Exemple de film',
      description: 'Ceci est un exemple de film.',
    };
    callback(null, { movie });
  },

  searchMovies: (call, callback) => {
    const movies = [
      {
        id: '1',
        title: 'Inception',
        description: 'Un voleur qui entre dans les rêves.',
      },
      {
        id: '2',
        title: 'Interstellar',
        description: 'Un voyage à travers les étoiles.',
      },
    ];
    callback(null, { movies });
  },
};

const server = new grpc.Server();
server.addService(movieProto.MovieService.service, movieService);

const port = 50051;
server.bindAsync(
  `0.0.0.0:${port}`,
  grpc.ServerCredentials.createInsecure(),
  (err, port) => {
    if (err) {
      console.error('Erreur:', err);
      return;
    }
    console.log(`Microservice Films démarré sur le port ${port}`);
  }
);